"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ProductCard } from "@/components/product/ProductCard";
import { facetValues, filterProducts, sortProducts } from "@/lib/catalog";
import { inr } from "@/lib/format";
import { ChevronDownIcon, CloseIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/types";

type Filters = {
  priceMax?: number;
  colours: string[];
  fabrics: string[];
  patterns: string[];
  sizes: string[];
  occasions: string[];
  inStock: boolean;
};

const empty: Filters = {
  colours: [],
  fabrics: [],
  patterns: [],
  sizes: [],
  occasions: [],
  inStock: false,
};

export function CollectionView({
  products,
  sortDefault = "featured",
}: {
  products: Product[];
  sortDefault?: string;
}) {
  const [filters, setFilters] = useState<Filters>(empty);
  const [sort, setSort] = useState(sortDefault);
  const [visible, setVisible] = useState(12);
  const [mobileFilters, setMobileFilters] = useState(false);
  const facets = useMemo(() => facetValues(products), [products]);

  const filtered = useMemo(() => {
    const result = filterProducts(products, {
      priceMax: filters.priceMax,
      colours: filters.colours,
      fabrics: filters.fabrics,
      patterns: filters.patterns,
      sizes: filters.sizes,
      occasions: filters.occasions,
      inStock: filters.inStock,
    });
    const sorted = sortProducts(result, sort);
    if (sort === "featured") {
      return [...sorted].sort(
        (a, b) =>
          Number(b.bestseller) - Number(a.bestseller) ||
          Number(b.newArrival) - Number(a.newArrival),
      );
    }
    return sorted;
  }, [products, filters, sort]);

  const activeCount =
    filters.colours.length +
    filters.fabrics.length +
    filters.patterns.length +
    filters.sizes.length +
    filters.occasions.length +
    (filters.priceMax ? 1 : 0) +
    (filters.inStock ? 1 : 0);

  const toggle = (key: keyof Filters, value: string) => {
    setFilters((f) => {
      const arr = f[key] as string[];
      return {
        ...f,
        [key]: arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value],
      };
    });
    setVisible(12);
  };

  const Group = ({
    title,
    items,
    field,
  }: {
    title: string;
    items: string[];
    field: keyof Filters;
  }) =>
    items.length === 0 ? null : (
      <div className="border-t border-line py-4">
        <p className="text-[10px] uppercase tracking-[0.2em] text-ink">{title}</p>
        <ul className="mt-3 space-y-2">
          {items.map((item) => {
            const active = (filters[field] as string[]).includes(item);
            return (
              <li key={item}>
                <label className="flex cursor-pointer items-center gap-2.5 text-[12px] text-muted hover:text-ink">
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center border ${
                      active ? "border-ink bg-ink" : "border-line"
                    }`}
                  >
                    {active && <span className="h-1.5 w-1.5 bg-ivory" />}
                  </span>
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={() => toggle(field, item)}
                    className="sr-only"
                  />
                  {item}
                </label>
              </li>
            );
          })}
        </ul>
      </div>
    );

  const FilterPanel = (
    <div>
      <div className="flex items-center justify-between">
        <p className="eyebrow text-gold">Filter</p>
        {activeCount > 0 && (
          <button onClick={() => setFilters(empty)} className="text-[10px] uppercase tracking-wider text-muted underline underline-offset-4">
            Clear all ({activeCount})
          </button>
        )}
      </div>

      <div className="border-t border-line py-4 mt-3">
        <p className="text-[10px] uppercase tracking-[0.2em]">Price</p>
        <input
          type="range"
          min={500}
          max={facets.maxPrice || 15000}
          step={100}
          value={filters.priceMax ?? facets.maxPrice ?? 15000}
          onChange={(e) => setFilters((f) => ({ ...f, priceMax: Number(e.target.value) }))}
          aria-label="Maximum price"
          className="mt-3 w-full accent-[#632B32]"
        />
        <div className="mt-1 flex justify-between text-[11px] text-muted">
          <span>₹500</span>
          <span>Up to {inr(filters.priceMax ?? facets.maxPrice ?? 15000)}</span>
        </div>
      </div>

      <Group title="Fabric" items={facets.fabrics} field="fabrics" />
      <Group title="Colour" items={facets.colours} field="colours" />
      <Group title="Pattern" items={facets.patterns} field="patterns" />
      <Group title="Size / Length" items={facets.sizes} field="sizes" />
      <Group title="Occasion" items={facets.occasions} field="occasions" />

      <div className="border-t border-line py-4">
        <label className="flex cursor-pointer items-center gap-2.5 text-[12px] text-muted hover:text-ink">
          <span
            className={`flex h-3.5 w-3.5 items-center justify-center border ${
              filters.inStock ? "border-ink bg-ink" : "border-line"
            }`}
          >
            {filters.inStock && <span className="h-1.5 w-1.5 bg-ivory" />}
          </span>
          <input
            type="checkbox"
            checked={filters.inStock}
            onChange={(e) => {
              setFilters((f) => ({ ...f, inStock: e.target.checked }));
              setVisible(12);
            }}
            className="sr-only"
          />
          In stock only
        </label>
      </div>
    </div>
  );

  return (
    <div className="mx-auto max-w-site px-5 pb-20 md:px-8">
      <div className="grid gap-10 md:grid-cols-[230px_1fr] md:gap-12">
        <aside className="hidden md:block" aria-label="Product filters">
          {FilterPanel}
        </aside>

        <div>
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-line py-3">
            <p className="text-[11px] uppercase tracking-[0.16em] text-muted">
              {filtered.length} {filtered.length === 1 ? "piece" : "pieces"}
            </p>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileFilters(true)}
                className="flex items-center gap-2 border border-line px-3 py-2 text-[10px] uppercase tracking-[0.16em] md:hidden"
              >
                Filter {activeCount > 0 && `(${activeCount})`}
              </button>
              <div className="relative">
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                  className="appearance-none border border-line bg-transparent py-2 pl-3 pr-8 text-[10px] uppercase tracking-[0.16em] outline-none"
                >
                  <option value="featured">Featured</option>
                  <option value="bestselling">Bestselling</option>
                  <option value="newest">Newest</option>
                  <option value="price-asc">Price: low to high</option>
                  <option value="price-desc">Price: high to low</option>
                </select>
                <ChevronDownIcon size={13} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2" />
              </div>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-serif text-2xl">No pieces match these filters.</p>
              <button onClick={() => setFilters(empty)} className="mt-4 border-b border-ink pb-1 text-[10px] uppercase tracking-[0.2em]">
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-9 md:grid-cols-3 md:gap-x-6">
                {filtered.slice(0, visible).map((p, i) => (
                  <motion.div
                    key={p.id}
                    initial={{ opacity: 0, y: 16 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: Math.min(i, 6) * 0.04 }}
                  >
                    <ProductCard product={p} index={i} />
                  </motion.div>
                ))}
              </div>
              {visible < filtered.length && (
                <div className="mt-12 flex justify-center">
                  <button onClick={() => setVisible((v) => v + 9)} className="btn btn-dark-outline">
                    Load more ({filtered.length - visible} remaining)
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <AnimatePresence>
        {mobileFilters && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-[75] bg-ink/40 md:hidden"
              onClick={() => setMobileFilters(false)}
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-0 z-[76] max-h-[85vh] overflow-y-auto bg-ivory p-5 md:hidden"
            >
              <div className="flex items-center justify-between">
                <p className="font-serif text-2xl">Filters</p>
                <button onClick={() => setMobileFilters(false)} aria-label="Close filters">
                  <CloseIcon size={20} />
                </button>
              </div>
              <div className="mt-4">{FilterPanel}</div>
              <button onClick={() => setMobileFilters(false)} className="btn btn-primary mt-5 w-full">
                Show {filtered.length} pieces
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
