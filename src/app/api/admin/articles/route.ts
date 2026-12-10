import crypto from "crypto";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import { slugify } from "@/lib/format";
import type { Article } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const title = String(body.title || "").trim();
  const slug = slugify(String(body.slug || title));
  if (!title || !slug) return NextResponse.json({ error: "Title is required." }, { status: 400 });

  const article: Article = {
    id: crypto.randomUUID(),
    slug,
    title,
    subtitle: String(body.subtitle || ""),
    category: String(body.category || "Craft"),
    readingTime: String(body.readingTime || "5 min read"),
    heroImage: String(body.heroImage || "/images/heritage/handloom.webp"),
    excerpt: String(body.excerpt || ""),
    body: String(body.body || ""),
    published: body.published !== false,
    updatedAt: new Date().toISOString(),
  };
  await mutateDB((db) => {
    if (db.articles.some((a) => a.slug === slug)) return;
    db.articles.unshift(article);
  });
  return NextResponse.json({ ok: true, article });
}

export async function PUT(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const result = await mutateDB((db) => {
    const article = db.articles.find((a) => a.id === body.id);
    if (!article) return null;
    const fields = ["title", "subtitle", "category", "readingTime", "heroImage", "excerpt", "body"] as const;
    fields.forEach((f) => {
      if (body[f] !== undefined) article[f] = String(body[f]);
    });
    if (body.slug !== undefined) article.slug = slugify(String(body.slug));
    if (body.published !== undefined) article.published = Boolean(body.published);
    article.updatedAt = new Date().toISOString();
    return article;
  });
  if (!result) return NextResponse.json({ error: "Article not found." }, { status: 404 });
  return NextResponse.json({ ok: true, article: result });
}

export async function DELETE(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const { searchParams } = new URL(request.url);
  const id = searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Article id is required." }, { status: 400 });
  await mutateDB((db) => {
    db.articles = db.articles.filter((a) => a.id !== id);
  });
  return NextResponse.json({ ok: true });
}
