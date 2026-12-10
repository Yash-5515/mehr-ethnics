import crypto from "crypto";
import { cookies } from "next/headers";
import { readDB, mutateDB } from "./db";
import type { User } from "./types";

const COOKIE = "mehr_session";
const SECRET = process.env.AUTH_SECRET || "mehr-dev-secret-change-in-production";
const MAX_AGE = 60 * 60 * 24 * 14;

export function hashPassword(password: string, salt?: string) {
  const s = salt || crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, s, 64).toString("hex");
  return `${s}:${hash}`;
}

export function verifyPassword(password: string, stored: string) {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  if (candidate.length !== expected.length) return false;
  return crypto.timingSafeEqual(candidate, expected);
}

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
}

export function createToken(payload: { uid: string; role: string }) {
  const body = Buffer.from(
    JSON.stringify({ ...payload, exp: Date.now() + MAX_AGE * 1000 }),
  ).toString("base64url");
  return `${body}.${sign(body)}`;
}

export function readToken(token: string): { uid: string; role: string } | null {
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (sign(body) !== sig) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString());
    if (data.exp < Date.now()) return null;
    return { uid: data.uid, role: data.role };
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<User | null> {
  const store = await cookies();
  const token = store.get(COOKIE)?.value;
  if (!token) return null;
  const data = readToken(token);
  if (!data) return null;
  const db = await readDB();
  return db.users.find((u) => u.id === data.uid) || null;
}

export async function setSession(user: User) {
  const store = await cookies();
  store.set(COOKIE, createToken({ uid: user.id, role: user.role }), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function clearSession() {
  const store = await cookies();
  store.delete(COOKIE);
}

export async function registerUser(input: {
  name: string;
  email: string;
  phone?: string;
  password: string;
}) {
  const email = input.email.trim().toLowerCase();
  const existing = await mutateDB((db) => db.users.find((u) => u.email === email));
  if (existing) throw new Error("An account already exists with this email.");
  const user: User = {
    id: crypto.randomUUID(),
    name: input.name.trim(),
    email,
    phone: input.phone,
    passwordHash: hashPassword(input.password),
    role: "customer",
    createdAt: new Date().toISOString(),
  };
  await mutateDB((db) => {
    db.users.push(user);
  });
  return user;
}

export async function authenticate(email: string, password: string) {
  const db = await readDB();
  const user = db.users.find(
    (u) => u.email === email.trim().toLowerCase(),
  );
  if (!user || !verifyPassword(password, user.passwordHash)) return null;
  return user;
}

export async function requireAdmin() {
  const user = await getSessionUser();
  if (!user || user.role !== "admin") return null;
  return user;
}

export const sessionCookieName = COOKIE;
