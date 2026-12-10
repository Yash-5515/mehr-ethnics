"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useShop } from "@/components/providers/ShopProvider";
import { ProductCard } from "@/components/product/ProductCard";
import type { Product } from "@/lib/types";

export function WishlistView() {
  const { wishlist, hydrated } = useShop();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!hydrated) return;
    if (wishlist.length === 0) {
      setProducts([]);
      setLoading(false);
      return;
    }
    fetch(`/api/products?slugs=${encodeURIComponent(wishlist.join(","))}`)
      .then((r) => r.json())
      .then((d) => setProducts(d.products || []))
      .catch(() => setProducts([]))
      .finally(() => setLoading(false));
  }, [wishlist, hydrated]);

  if (!hydrated || loading) {
    return <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">{[1, 2, 3, 4].map((i) => <div key={i} className="h-72 animate-pulse bg-cream" />)}</div>;
  }

  if (products.length === 0) {
    return (
      <div className="mt-10 border border-line bg-cream/50 px-6 py-16 text-center">
        <p className="font-serif text-3xl">Nothing saved yet.</p>
        <p className="mx-auto mt-3 max-w-sm text-[13px] leading-relaxed text-muted">
          Tap the heart on any piece to keep it here while you decide.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/sarees" className="btn btn-primary">Browse Sarees</Link>
          <Link href="/home-furnishings" className="btn btn-dark-outline">Home Furnishings</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-4 md:gap-6">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} />
      ))}
    </div>
  );
}
