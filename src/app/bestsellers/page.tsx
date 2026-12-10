import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { CollectionView } from "@/components/collection/CollectionView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Bestsellers | Mehr Ethnics",
  description: "The most-loved sarees and home textiles at Mehr Ethnics.",
  alternates: { canonical: "/bestsellers" },
};

export default async function BestsellersPage() {
  const db = await readDB();
  const products = db.products.filter((p) => p.published && p.bestseller);
  return (
    <div className="mx-auto max-w-site px-5 pb-10 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow text-gold">Most loved</p>
      <h1 className="mt-3 font-serif text-[40px] leading-none md:text-[60px]">Bestsellers</h1>
      <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-muted">
        Pieces our customers return to, chosen season after season.
      </p>
      <div className="mt-8">
        <CollectionView products={products} sortDefault="bestselling" />
      </div>
    </div>
  );
}
