import type { DB } from "./types";
import { buildSeed } from "./seed";

/**
 * The store is kept as one JSON document. Two backends implement it:
 *  - Cloudflare D1 (the `DB` binding) when the app runs on Workers.
 *  - A JSON file under `data/` for local `next dev` / `next start`.
 * Both go through readDB / mutateDB, so the rest of the app does not care.
 */

type MinimalD1 = {
  prepare(sql: string): {
    bind(...values: unknown[]): {
      first<T = unknown>(): Promise<T | null>;
      run(): Promise<{ success: boolean; meta?: { changes?: number } }>;
    };
  };
  exec(sql: string): Promise<unknown>;
};

const TABLE = "mehr_store";
const CREATE_SQL = `CREATE TABLE IF NOT EXISTS ${TABLE} (id INTEGER PRIMARY KEY CHECK (id = 1), data TEXT NOT NULL, version INTEGER NOT NULL DEFAULT 1, updated_at TEXT NOT NULL)`;

/* ------------------------------- D1 backend ------------------------------- */

let d1Promise: Promise<MinimalD1 | null> | undefined;
let schemaReady = false;

async function getD1(): Promise<MinimalD1 | null> {
  if (d1Promise) return d1Promise;
  d1Promise = (async () => {
    if (process.env.MEHR_STORE === "file") return null;
    try {
      const mod = await import("@opennextjs/cloudflare");
      const ctx = await mod.getCloudflareContext({ async: true });
      const binding = (ctx?.env as { DB?: MinimalD1 } | undefined)?.DB;
      return binding ?? null;
    } catch {
      return null;
    }
  })();
  return d1Promise;
}

async function ensureSchema(db: MinimalD1) {
  if (schemaReady) return;
  await db.exec(CREATE_SQL);
  schemaReady = true;
}

type Row = { data: string; version: number };

async function selectRow(db: MinimalD1): Promise<Row | null> {
  return db
    .prepare(`SELECT data, version FROM ${TABLE} WHERE id = 1`)
    .bind()
    .first<Row>();
}

async function loadD1(db: MinimalD1): Promise<{ data: DB; version: number }> {
  await ensureSchema(db);
  const row = await selectRow(db);
  if (row) return { data: JSON.parse(row.data) as DB, version: row.version };

  const seed = await buildSeed();
  const insert = await db
    .prepare(
      `INSERT INTO ${TABLE} (id, data, version, updated_at) VALUES (1, ?, 1, ?)
       ON CONFLICT (id) DO NOTHING`,
    )
    .bind(JSON.stringify(seed), new Date().toISOString())
    .run();
  if (insert.meta?.changes === 1) return { data: seed, version: 1 };

  // Another isolate seeded first; use its copy.
  const raced = await selectRow(db);
  if (raced) return { data: JSON.parse(raced.data) as DB, version: raced.version };
  throw new Error("The store could not be opened.");
}

/** Write only if nobody else changed the row since we read it. */
async function saveD1(db: MinimalD1, data: DB, version: number): Promise<boolean> {
  const result = await db
    .prepare(
      `UPDATE ${TABLE} SET data = ?, version = version + 1, updated_at = ?
       WHERE id = 1 AND version = ?`,
    )
    .bind(JSON.stringify(data), new Date().toISOString(), version)
    .run();
  return result.meta?.changes === 1;
}

/* ------------------------------ File backend ------------------------------ */

type FileStore = {
  read(): Promise<DB>;
  write(db: DB): Promise<void>;
  reset(db: DB): Promise<void>;
};

let fileStore: Promise<FileStore> | undefined;

function getFileStore(): Promise<FileStore> {
  if (!fileStore) {
    fileStore = (async () => {
      const { promises: fs } = await import("fs");
      const path = await import("path");
      const dir = process.env.MEHR_DATA_DIR || path.join(process.cwd(), "data");
      const file = path.join(dir, "db.json");

      return {
        async read() {
          try {
            return JSON.parse(await fs.readFile(file, "utf8")) as DB;
          } catch {
            const seed = await buildSeed();
            await fs.mkdir(dir, { recursive: true });
            await fs.writeFile(file, JSON.stringify(seed, null, 2), "utf8");
            return seed;
          }
        },
        async write(db: DB) {
          await fs.mkdir(dir, { recursive: true });
          const tmp = `${file}.tmp`;
          await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
          await fs.rename(tmp, file);
        },
        async reset(db: DB) {
          await fs.mkdir(dir, { recursive: true });
          await fs.writeFile(file, JSON.stringify(db, null, 2), "utf8");
        },
      };
    })();
  }
  return fileStore;
}

/* --------------------------------- Public --------------------------------- */

let fileCache: DB | null = null;
const LOCAL = () => process.env.MEHR_STORE !== "d1";

export async function readDB(): Promise<DB> {
  const d1 = await getD1();
  if (d1) return (await loadD1(d1)).data;
  if (fileCache) return fileCache;
  const store = await getFileStore();
  fileCache = await store.read();
  return fileCache;
}

let queue: Promise<unknown> = Promise.resolve();

/** Serialise writes in this isolate; D1 compares versions across isolates. */
export async function mutateDB<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  const task = async (): Promise<T> => {
    const d1 = await getD1();
    if (!d1) {
      const store = await getFileStore();
      const db = fileCache ?? (await store.read());
      const result = await fn(db);
      fileCache = db;
      await store.write(db);
      return result;
    }
    for (let attempt = 0; attempt < 8; attempt++) {
      const { data: db, version } = await loadD1(d1);
      const result = await fn(db);
      if (await saveD1(d1, db, version)) return result;
      await new Promise((resolve) => setTimeout(resolve, 20 * (attempt + 1)));
    }
    throw new Error("The store is busy. Please try again.");
  };

  const next = queue.then(task, task);
  queue = next.catch(() => undefined);
  return next;
}

export async function resetDB() {
  const seed = await buildSeed();
  const d1 = await getD1();
  if (d1) {
    await ensureSchema(d1);
    await d1
      .prepare(
        `INSERT INTO ${TABLE} (id, data, version, updated_at) VALUES (1, ?, 1, ?)
         ON CONFLICT (id) DO UPDATE SET data = excluded.data, version = ${TABLE}.version + 1, updated_at = excluded.updated_at`,
      )
      .bind(JSON.stringify(seed), new Date().toISOString())
      .run();
    return;
  }
  if (LOCAL()) fileCache = null;
  await (await getFileStore()).reset(seed);
}
