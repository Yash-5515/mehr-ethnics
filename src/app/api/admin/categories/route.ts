import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import { slugify } from "@/lib/format";
import type { Category } from "@/lib/types";

export const dynamic = "force-dynamic";

function normalise(body: Record<string, unknown>): Partial<Category> {
  const out: Partial<Category> = {};
  if (body.name !== undefined) out.name = String(body.name).trim();
  if (body.slug !== undefined) out.slug = slugify(String(body.slug));
  if (body.division !== undefined) out.division = body.division === "home" ? "home" : "sarees";
  if (body.parentSlug !== undefined) out.parentSlug = body.parentSlug ? String(body.parentSlug) : null;
  if (body.tagline !== undefined) out.tagline = String(body.tagline);
  if (body.intro !== undefined) out.intro = String(body.intro);
  if (body.bannerImage !== undefined) out.bannerImage = String(body.bannerImage);
  if (body.cardImage !== undefined) out.cardImage = String(body.cardImage);
  if (body.order !== undefined) out.order = Number(body.order) || 0;
  if (body.seoTitle !== undefined) out.seoTitle = String(body.seoTitle);
  if (body.seoDescription !== undefined) out.seoDescription = String(body.seoDescription);
  return out;
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const data = normalise(body);
  if (!data.name || !data.slug)
    return NextResponse.json({ error: "Name and slug are required." }, { status: 400 });

  const clash = await mutateDB((db) => db.categories.some((c) => c.slug === data.slug));
  if (clash) return NextResponse.json({ error: "Another category uses this slug." }, { status: 400 });

  const category: Category = {
    id: crypto.randomUUID(),
    name: data.name,
    slug: data.slug,
    division: data.division || "sarees",
    parentSlug: data.parentSlug ?? null,
    tagline: data.tagline || "",
    intro: data.intro || "",
    bannerImage: data.bannerImage || "/images/editorial/hero-veranda.webp",
    cardImage: data.cardImage || "/images/editorial/hero-veranda.webp",
    order: data.order ?? 99,
    seoTitle: data.seoTitle || `${data.name} | Mehr Ethnics`,
    seoDescription: data.seoDescription || data.intro?.slice(0, 155) || "",
  };

  await mutateDB((db) => {
    db.categories.push(category);
  });
  return NextResponse.json({ ok: true, category });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const data = normalise(body);
  const result = await mutateDB((db) => {
    const category = db.categories.find((c) => c.id === body.id);
    if (!category) return null;
    if (data.slug && db.categories.some((c) => c.slug === data.slug && c.id !== body.id))
      return "clash" as const;
    Object.assign(category, data);
    return category;
  });
  if (result === null) return NextResponse.json({ error: "Category not found." }, { status: 404 });
  if (result === "clash") return NextResponse.json({ error: "Another category uses this slug." }, { status: 400 });
  return NextResponse.json({ ok: true, category: result });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Category id is required." }, { status: 400 });
  const blocked = await mutateDB((db) => {
    const category = db.categories.find((c) => c.id === id);
    if (!category) return "missing" as const;
    if (db.categories.some((c) => c.parentSlug === category.slug)) return "children" as const;
    if (db.products.some((p) => p.categoryId === id)) return "products" as const;
    db.categories = db.categories.filter((c) => c.id !== id);
    return "ok" as const;
  });
  if (blocked === "missing") return NextResponse.json({ error: "Category not found." }, { status: 404 });
  if (blocked === "children")
    return NextResponse.json({ error: "Move or delete its subcategories first." }, { status: 400 });
  if (blocked === "products")
    return NextResponse.json({ error: "Move its products to another category first." }, { status: 400 });
  return NextResponse.json({ ok: true });
}
