import { NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ error: "Not signed in." }, { status: 401 });
  const db = await readDB();
  const orders = db.orders
    .filter((o) => o.userId === user.id || o.customer.email === user.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return NextResponse.json({ orders });
}
