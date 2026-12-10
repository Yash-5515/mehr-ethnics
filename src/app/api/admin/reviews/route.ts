import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const result = await mutateDB((db) => {
    const review = db.reviews.find((r) => r.id === body.id);
    if (!review) return null;
    if (body.approved !== undefined) review.approved = Boolean(body.approved);
    if (body.verifiedPurchase !== undefined) review.verifiedPurchase = Boolean(body.verifiedPurchase);
    return review;
  });
  if (!result) return NextResponse.json({ error: "Review not found." }, { status: 404 });
  return NextResponse.json({ ok: true, review: result });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Review id is required." }, { status: 400 });
  await mutateDB((db) => {
    db.reviews = db.reviews.filter((r) => r.id !== id);
  });
  return NextResponse.json({ ok: true });
}
