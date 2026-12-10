import { promises as fs } from "fs";
import path from "path";
import type { DB } from "./types";
import { buildSeed } from "./seed";

const DATA_DIR = process.env.MEHR_DATA_DIR || path.join(process.cwd(), "data");
const DB_FILE = path.join(DATA_DIR, "db.json");

let cache: DB | null = null;
let queue: Promise<unknown> = Promise.resolve();

async function ensureFile(): Promise<DB> {
  try {
    const raw = await fs.readFile(DB_FILE, "utf8");
    return JSON.parse(raw) as DB;
  } catch {
    const seed = await buildSeed();
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
    return seed;
  }
}

export async function readDB(): Promise<DB> {
  if (cache) return cache;
  cache = await ensureFile();
  return cache;
}

/** Serialise all writes so concurrent requests cannot clobber the file. */
export async function mutateDB<T>(fn: (db: DB) => T | Promise<T>): Promise<T> {
  let result!: T;
  queue = queue.then(async () => {
    const db = await readDB();
    result = await fn(db);
    cache = db;
    await fs.mkdir(DATA_DIR, { recursive: true });
    const tmp = DB_FILE + ".tmp";
    await fs.writeFile(tmp, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmp, DB_FILE);
  });
  await queue;
  return result;
}

export async function resetDB() {
  const seed = await buildSeed();
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(DB_FILE, JSON.stringify(seed, null, 2), "utf8");
  cache = seed;
}
