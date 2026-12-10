import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { CollectionView } from "@/components/collection/CollectionView";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Search",
  robots: { index: false, follow: true },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const query = q.trim().toLowerCase();
  const db = await readDB();
  const results = query
    ? db.products.filter((p) => {
        const haystack = [p.name, p.fabric, p.pattern, p.colour, p.occasion || "", p.description, p.collectionSlugs.join(" ")]
          .join(" ")
          .toLowerCase();
        return query.split(/\s+/).every((w) => haystack.includes(w));
      })
    : [];

  return (
    <div className="mx-auto max-w-site px-5 pb-10 pt-12 md:px-8 md:pt-16">
      <p className="eyebrow text-gold">Search</p>
      <h1 className="mt-3 font-serif text-[36px] leading-none md:text-[52px]">
        {query ? `“${q}”` : "What are you looking for?"}
      </h1>
      <p className="mt-3 text-[12.5px] text-muted">
        {query ? `${results.length} ${results.length === 1 ? "piece" : "pieces"} found` : "Search by fabric, colour, pattern or collection."}
      </p>
      {query && results.length > 0 && (
        <div className="mt-6">
          <CollectionView products={results} />
        </div>
      )}
      {query && results.length === 0 && (
        <div className="mt-8 border border-line bg-cream/50 px-6 py-14 text-center">
          <p className="font-serif text-2xl">No pieces match that search.</p>
          <p className="mt-2 text-[12.5px] text-muted">Try “Kota”, “Chanderi”, “bedsheet” or “curtain”.</p>
        </div>
      )}
    </div>
  );
}
