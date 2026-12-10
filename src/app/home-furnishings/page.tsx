import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { categoryTree } from "@/lib/catalog";
import { DivisionLanding } from "@/components/collection/DivisionLanding";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home Furnishings in Jaipur — Bedsheets, Cushions & Curtains | Mehr Ethnics",
  description:
    "Hand-block printed cotton bedsheets, cushion covers and curtains from Mehr Ethnics, Jaipur. Ethnic home furnishing textiles for modern Indian homes.",
  alternates: { canonical: "/home-furnishings" },
};

export default async function HomeFurnishingsPage() {
  const db = await readDB();
  const root = categoryTree(db, "home")[0];
  if (!root) notFound();
  const products = db.products.filter((p) => p.published && p.division === "home");
  return (
    <DivisionLanding
      root={root}
      products={products}
      articles={db.articles.filter((a) => a.published)}
      divisionLabel="Division II · Home Furnishings"
      quote="Cotton printed by hand, in small batches. The bed, the sofa and the window — dressed with the same care as the self."
    />
  );
}
