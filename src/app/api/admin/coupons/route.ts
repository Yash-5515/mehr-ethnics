import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import type { Coupon } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const code = String(body.code || "").trim().toUpperCase();
  if (!code) return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
  const clash = await mutateDB((db) => db.coupons.some((c) => c.code === code));
  if (clash) return NextResponse.json({ error: "This coupon already exists." }, { status: 400 });

  const coupon: Coupon = {
    code,
    type: body.type === "fixed" ? "fixed" : "percent",
    value: Math.max(1, Number(body.value) || 1),
    minSubtotal: Math.max(0, Number(body.minSubtotal) || 0),
    active: body.active !== false,
    usageLimit: Math.max(1, Number(body.usageLimit) || 100),
    used: 0,
    expiresAt: body.expiresAt || undefined,
    description: String(body.description || ""),
  };
  await mutateDB((db) => {
    db.coupons.push(coupon);
  });
  return NextResponse.json({ ok: true, coupon });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const result = await mutateDB((db) => {
    const coupon = db.coupons.find((c) => c.code === body.code);
    if (!coupon) return null;
    if (body.active !== undefined) coupon.active = Boolean(body.active);
    if (body.value !== undefined) coupon.value = Number(body.value);
    if (body.minSubtotal !== undefined) coupon.minSubtotal = Number(body.minSubtotal);
    if (body.usageLimit !== undefined) coupon.usageLimit = Number(body.usageLimit);
    if (body.description !== undefined) coupon.description = String(body.description);
    return coupon;
  });
  if (!result) return NextResponse.json({ error: "Coupon not found." }, { status: 404 });
  return NextResponse.json({ ok: true, coupon: result });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  if (!code) return NextResponse.json({ error: "Coupon code is required." }, { status: 400 });
  await mutateDB((db) => {
    db.coupons = db.coupons.filter((c) => c.code !== code);
  });
  return NextResponse.json({ ok: true });
}
