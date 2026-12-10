import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const number = String(body.number || "").trim().toUpperCase();
  const phone = String(body.phone || "").replace(/\D/g, "").slice(-10);
  if (!number || phone.length !== 10) {
    return NextResponse.json({ error: "Enter your order number and the 10-digit mobile number used at checkout." }, { status: 400 });
  }
  const db = await readDB();
  const order = db.orders.find(
    (o) => o.number.toUpperCase() === number && o.customer.phone.endsWith(phone),
  );
  if (!order) {
    return NextResponse.json({ error: "No order matches those details. Check the order number and mobile number." }, { status: 404 });
  }
  return NextResponse.json({ number: order.number });
}
