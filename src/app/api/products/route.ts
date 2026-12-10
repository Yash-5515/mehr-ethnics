import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slugs = (searchParams.get("slugs") || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const db = await readDB();
  let products = db.products.filter((p) => p.published);
  if (slugs.length) products = products.filter((p) => slugs.includes(p.slug));
  return NextResponse.json({ products });
}
