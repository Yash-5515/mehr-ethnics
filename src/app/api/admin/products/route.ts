import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import { slugify } from "@/lib/format";
import type { Product } from "@/lib/types";

export const dynamic = "force-dynamic";

function normalise(body: Record<string, unknown>): Partial<Product> {
  const out: Partial<Product> = {};
  if (body.name !== undefined) out.name = String(body.name).trim();
  if (body.slug !== undefined) out.slug = slugify(String(body.slug));
  if (body.sku !== undefined) out.sku = String(body.sku).trim();
  if (body.division !== undefined) out.division = body.division === "home" ? "home" : "sarees";
  if (body.categoryId !== undefined) out.categoryId = String(body.categoryId);
  if (body.collectionSlugs !== undefined)
    out.collectionSlugs = Array.isArray(body.collectionSlugs)
      ? body.collectionSlugs.map(String)
      : String(body.collectionSlugs)
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
  if (body.price !== undefined) out.price = Math.max(0, Number(body.price) || 0);
  if (body.mrp !== undefined) out.mrp = body.mrp ? Math.max(0, Number(body.mrp)) : undefined;
  if (body.fabric !== undefined) out.fabric = String(body.fabric);
  if (body.pattern !== undefined) out.pattern = String(body.pattern);
  if (body.colour !== undefined) out.colour = String(body.colour);
  if (body.occasion !== undefined) out.occasion = String(body.occasion);
  if (body.material !== undefined) out.material = String(body.material);
  if (body.description !== undefined) out.description = String(body.description);
  if (body.care !== undefined) out.care = String(body.care);
  if (body.dimensions !== undefined) out.dimensions = String(body.dimensions);
  if (body.images !== undefined)
    out.images = Array.isArray(body.images)
      ? body.images.map(String)
      : String(body.images)
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean);
  if (body.stock !== undefined) out.stock = Math.max(0, Number(body.stock) || 0);
  if (body.bestseller !== undefined) out.bestseller = Boolean(body.bestseller);
  if (body.newArrival !== undefined) out.newArrival = Boolean(body.newArrival);
  if (body.published !== undefined) out.published = Boolean(body.published);
  if (body.placeholderImages !== undefined) out.placeholderImages = Boolean(body.placeholderImages);
  if (body.variants !== undefined) out.variants = body.variants as Product["variants"];
  return out;
}

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const data = normalise(body);
  if (!data.name || !data.slug || !data.categoryId)
    return NextResponse.json({ error: "Name, slug and category are required." }, { status: 400 });

  const product: Product = {
    id: crypto.randomUUID(),
    name: data.name,
    slug: data.slug,
    sku: data.sku || `ME-${Date.now().toString().slice(-6)}`,
    division: data.division || "sarees",
    categoryId: data.categoryId,
    collectionSlugs: data.collectionSlugs || [],
    price: data.price || 0,
    mrp: data.mrp,
    fabric: data.fabric || "",
    pattern: data.pattern || "",
    colour: data.colour || "",
    occasion: data.occasion || "",
    material: data.material || "",
    description: data.description || "",
    care: data.care || "",
    dimensions: data.dimensions || "",
    images: data.images?.length ? data.images : ["/images/products/placeholder.webp"],
    variants: data.variants || [],
    stock: data.stock ?? 0,
    bestseller: data.bestseller ?? false,
    newArrival: data.newArrival ?? true,
    published: data.published ?? true,
    placeholderImages: data.placeholderImages ?? false,
    createdAt: new Date().toISOString(),
  };

  const clash = await mutateDB((db) => db.products.some((p) => p.slug === product.slug));
  if (clash) return NextResponse.json({ error: "Another product already uses this slug." }, { status: 400 });

  await mutateDB((db) => {
    db.products.unshift(product);
  });
  return NextResponse.json({ ok: true, product });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  if (!body.id) return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  const data = normalise(body);

  const result = await mutateDB((db) => {
    const product = db.products.find((p) => p.id === body.id);
    if (!product) return null;
    if (data.slug && db.products.some((p) => p.slug === data.slug && p.id !== body.id))
      return "slug-clash" as const;
    Object.assign(product, data);
    return product;
  });

  if (result === null) return NextResponse.json({ error: "Product not found." }, { status: 404 });
  if (result === "slug-clash")
    return NextResponse.json({ error: "Another product already uses this slug." }, { status: 400 });
  return NextResponse.json({ ok: true, product: result });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Product id is required." }, { status: 400 });
  await mutateDB((db) => {
    db.products = db.products.filter((p) => p.id !== id);
  });
  return NextResponse.json({ ok: true });
}
