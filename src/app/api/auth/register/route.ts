import { NextResponse } from "next/server";
import { registerUser, setSession } from "@/lib/auth";
import { mutateDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim();
  const phone = String(body.phone || "").replace(/\D/g, "");
  const password = String(body.password || "");

  if (name.length < 2) return NextResponse.json({ error: "Enter your name." }, { status: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  if (password.length < 8)
    return NextResponse.json({ error: "Use at least 8 characters for your password." }, { status: 400 });
  if (phone && !/^[6-9]\d{9}$/.test(phone))
    return NextResponse.json({ error: "Enter a valid 10-digit mobile number." }, { status: 400 });

  try {
    const user = await registerUser({ name, email, phone, password });
    await setSession(user);
    // Link earlier guest orders with the same email.
    await mutateDB((db) => {
      db.orders.forEach((o) => {
        if (!o.userId && o.customer.email === user.email) o.userId = user.id;
      });
    });
    return NextResponse.json({ ok: true, redirect: body.next || "/account" });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Could not create the account." },
      { status: 400 },
    );
  }
}
