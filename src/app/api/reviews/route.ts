import crypto from "crypto";
import { NextResponse } from "next/server";
import { mutateDB, readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const body = await request.json().catch(() => ({}));
  const productId = String(body.productId || "");
  const name = String(body.name || "").trim().slice(0, 60);
  const title = String(body.title || "").trim().slice(0, 90);
  const text = String(body.body || "").trim().slice(0, 1200);
  const rating = Math.min(5, Math.max(1, Number(body.rating) || 5));

  if (!name || !title || text.length < 10) {
    return NextResponse.json(
      { error: "Please add your name, a headline and a few words about the piece." },
      { status: 400 },
    );
  }

  const db = await readDB();
  const product = db.products.find((p) => p.id === productId);
  if (!product) return NextResponse.json({ error: "Product not found." }, { status: 404 });

  await mutateDB((db) => {
    db.reviews.push({
      id: crypto.randomUUID(),
      productId,
      name,
      rating,
      title,
      body: text,
      createdAt: new Date().toISOString(),
      verifiedPurchase: false,
      approved: false,
    });
  });

  return NextResponse.json({ ok: true, pending: true });
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const productId = searchParams.get("productId");
  const db = await readDB();
  const reviews = db.reviews.filter(
    (r) => r.approved && (!productId || r.productId === productId),
  );
  return NextResponse.json({ reviews });
}
