"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/components/providers/ShopProvider";
import { CloseIcon, SearchIcon } from "@/components/ui/Icons";
import { inr } from "@/lib/format";

type Hit = {
  slug: string;
  name: string;
  price: number;
  image: string;
  division: string;
  fabric: string;
};

const suggestions = ["Kota Doria", "Chanderi", "Banarasi", "Bedsheets", "Cushion covers", "Curtains"];

export function SearchOverlay() {
  const { searchOpen, setSearchOpen } = useShop();
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<Hit[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (searchOpen) {
      const t = setTimeout(() => inputRef.current?.focus(), 120);
      return () => clearTimeout(t);
    }
    setQ("");
    setHits([]);
  }, [searchOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSearchOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [setSearchOpen]);

  useEffect(() => {
    if (!q.trim()) {
      setHits([]);
      return;
    }
    setLoading(true);
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`);
        const data = await res.json();
        setHits(data.results || []);
      } catch {
        setHits([]);
      } finally {
        setLoading(false);
      }
    }, 220);
    return () => clearTimeout(t);
  }, [q]);

  return (
    <AnimatePresence>
      {searchOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[80] bg-ivory/98 backdrop-blur"
          role="dialog"
          aria-modal="true"
          aria-label="Search products"
        >
          <div className="mx-auto max-w-4xl px-5 pt-6 md:pt-16">
            <div className="flex items-center justify-between">
              <p className="eyebrow text-gold">Search Mehr Ethnics</p>
              <button onClick={() => setSearchOpen(false)} aria-label="Close search" className="p-2 -mr-2">
                <CloseIcon size={22} />
              </button>
            </div>

            <div className="mt-6 flex items-center gap-3 border-b border-ink/30 pb-3">
              <SearchIcon size={22} className="text-muted" />
              <input
                ref={inputRef}
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Try “Kota Doria”"
                aria-label="Search"
                className="w-full bg-transparent font-serif text-2xl outline-none placeholder:text-muted/60 md:text-4xl"
              />
              {loading && <span className="text-[10px] uppercase tracking-widest text-muted">…</span>}
            </div>

            {!q && (
              <div className="mt-6 flex flex-wrap gap-2">
                {suggestions.map((s) => (
                  <button
                    key={s}
                    onClick={() => setQ(s)}
                    className="border border-line px-3 py-1.5 text-[11px] tracking-wide text-muted transition-colors hover:border-ink hover:text-ink"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-8 max-h-[62vh] overflow-y-auto pb-10">
              {q && hits.length === 0 && !loading && (
                <p className="text-[13px] text-muted">
                  No pieces match “{q}”. Try a fabric, a colour, or browse our collections.
                </p>
              )}
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                {hits.map((h) => (
                  <Link
                    key={h.slug}
                    href={`/products/${h.slug}`}
                    onClick={() => setSearchOpen(false)}
                    className="group"
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-sand/20 img-zoom">
                      <Image src={h.image} alt={h.name} fill sizes="30vw" className="object-cover" />
                    </div>
                    <p className="mt-2 font-serif text-[16px] leading-tight">{h.name}</p>
                    <p className="text-[11px] text-muted">{h.fabric}</p>
                    <p className="text-[12.5px]">{inr(h.price)}</p>
                  </Link>
                ))}
              </div>
              {hits.length > 0 && (
                <Link
                  href={`/search?q=${encodeURIComponent(q)}`}
                  onClick={() => setSearchOpen(false)}
                  className="mt-8 inline-block border-b border-ink pb-1 text-[10px] uppercase tracking-[0.22em]"
                >
                  See all results
                </Link>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
