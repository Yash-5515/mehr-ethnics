import { NextResponse } from "next/server";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const limit = Number(searchParams.get("limit") || 6);
  if (!q) return NextResponse.json({ results: [] });

  const db = await readDB();
  const words = q.split(/\s+/);
  const results = db.products
    .filter((p) => p.published)
    .map((p) => {
      const haystack = [
        p.name,
        p.fabric,
        p.pattern,
        p.colour,
        p.occasion || "",
        p.description,
        p.collectionSlugs.join(" "),
      ]
        .join(" ")
        .toLowerCase();
      const score = words.reduce((n, w) => n + (haystack.includes(w) ? 1 : 0), 0);
      return { p, score };
    })
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score || Number(b.p.bestseller) - Number(a.p.bestseller))
    .slice(0, limit)
    .map(({ p }) => ({
      slug: p.slug,
      name: p.name,
      price: p.price,
      image: p.images[0],
      division: p.division,
      fabric: p.fabric,
    }));

  return NextResponse.json({ results });
}
