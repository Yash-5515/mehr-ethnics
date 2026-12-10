import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";
import { checkPincode } from "@/lib/delivery";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const db = await readDB();
  const result = checkPincode(String(body.pin || ""), db.delivery, Number(body.subtotal) || 0);
  return NextResponse.json(result);
}
