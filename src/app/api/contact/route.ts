import crypto from "crypto";
import { NextResponse } from "next/server";
import { mutateDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim().slice(0, 80);
  const email = String(body.email || "").trim().toLowerCase();
  const phone = String(body.phone || "").replace(/\D/g, "").slice(0, 10);
  const subject = String(body.subject || "Other").slice(0, 60);
  const message = String(body.message || "").trim().slice(0, 2000);

  if (!name || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || message.length < 5) {
    return NextResponse.json({ error: "Add your name, a valid email and a short message." }, { status: 400 });
  }

  await mutateDB((db) => {
    db.messages.unshift({
      id: crypto.randomUUID(),
      name,
      email,
      phone,
      subject,
      message,
      at: new Date().toISOString(),
      read: false,
    });
  });

  return NextResponse.json({ ok: true });
}
