import type { MetadataRoute } from "next";
import { readDB } from "@/lib/db";

const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const db = await readDB();
  const now = new Date();

  const staticRoutes = [
    "",
    "/sarees",
    "/home-furnishings",
    "/heritage-edit",
    "/about",
    "/contact",
    "/new-arrivals",
    "/bestsellers",
    "/policies/shipping",
    "/policies/returns",
    "/policies/privacy",
    "/policies/terms",
  ].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : 0.8,
  }));

  const categories = db.categories.map((c) => ({
    url: `${base}/${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: 0.7,
  }));

  const products = db.products
    .filter((p) => p.published)
    .map((p) => ({
      url: `${base}/products/${p.slug}`,
      lastModified: new Date(p.createdAt),
      changeFrequency: "weekly" as const,
      priority: 0.9,
    }));

  const articles = db.articles
    .filter((a) => a.published)
    .map((a) => ({
      url: `${base}/heritage-edit/${a.slug}`,
      lastModified: new Date(a.updatedAt),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    }));

  return [...staticRoutes, ...categories, ...products, ...articles];
}
