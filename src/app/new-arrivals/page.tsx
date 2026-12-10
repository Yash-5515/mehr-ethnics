import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { CollectionView } from "@/components/collection/CollectionView";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "New Arrivals | Mehr Ethnics",
  description: "The newest sarees and home textiles from Mehr Ethnics, Jaipur.",
  alternates: { canonical: "/new-arrivals" },
};

export default async function NewArrivalsPage() {
  const db = await readDB();
  const products = db.products.filter((p) => p.published && p.newArrival);
  return (
    <div className="mx-auto max-w-site px-5 pb-10 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow text-gold">Just arrived</p>
      <h1 className="mt-3 font-serif text-[40px] leading-none md:text-[60px]">New Arrivals</h1>
      <p className="mt-4 max-w-xl text-[13px] leading-relaxed text-muted">
        New weaves and new prints, added as they are finished. Small runs, so availability
        changes quickly.
      </p>
      <div className="mt-8">
        <CollectionView products={products} sortDefault="newest" />
      </div>
    </div>
  );
}
