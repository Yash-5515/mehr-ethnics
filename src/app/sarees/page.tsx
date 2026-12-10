import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { categoryTree } from "@/lib/catalog";
import { DivisionLanding } from "@/components/collection/DivisionLanding";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sarees in Jaipur — Kota Doria, Chanderi, Silk & Banarasi | Mehr Ethnics",
  description:
    "Shop handloom sarees from Mehr Ethnics, Jaipur. Kota Doria, Chanderi, silk, Banarasi, cotton and festive sarees, delivered across Jaipur and India.",
  alternates: { canonical: "/sarees" },
};

export default async function SareesPage() {
  const db = await readDB();
  const root = categoryTree(db, "sarees")[0];
  if (!root) notFound();
  const products = db.products.filter((p) => p.published && p.division === "sarees");
  return (
    <DivisionLanding
      root={root}
      products={products}
      articles={db.articles.filter((a) => a.published)}
      divisionLabel="Division I · Ethnic Fashion"
      quote="Six yards, woven rather than printed. Each saree is chosen for the quality of its cloth first."
    />
  );
}
