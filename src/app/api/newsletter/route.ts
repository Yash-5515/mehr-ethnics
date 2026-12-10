import { NextResponse } from "next/server";
import { mutateDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const email = String(body.email || "").trim().toLowerCase();
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }
  await mutateDB((db) => {
    if (!db.newsletter.some((n) => n.email === email)) {
      db.newsletter.push({ email, at: new Date().toISOString() });
    }
  });
  return NextResponse.json({ ok: true });
}
