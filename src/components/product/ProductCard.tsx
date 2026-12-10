"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/components/providers/ShopProvider";
import { defaultSelection, resolveVariant } from "@/lib/pricing";
import { inr, pct } from "@/lib/format";
import { CloseIcon, HeartIcon, PlusIcon } from "@/components/ui/Icons";
import type { Product } from "@/lib/types";

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { toggleWishlist, inWishlist, addToBag } = useShop();
  const [quick, setQuick] = useState(false);
  const [hovered, setHovered] = useState(false);
  const saved = inWishlist(product.slug);
  const discount = product.mrp ? pct(product.mrp, product.price) : 0;
  const second = product.images[1] || product.images[0];

  return (
    <article
      className="group relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
    >
      <div className="relative aspect-[4/5] overflow-hidden bg-sand/20">
        <Link href={`/products/${product.slug}`} aria-label={product.name} data-cursor="view" className="absolute inset-0">
          <Image
            src={hovered && second ? second : product.images[0]}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-[1.04]"
            priority={index < 4}
          />
        </Link>

        <div className="pointer-events-none absolute left-3 top-3 flex flex-col gap-1.5">
          {product.newArrival && (
            <span className="bg-ivory/95 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-ink">
              New
            </span>
          )}
          {discount > 0 && (
            <span className="bg-burgundy px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory">
              {discount}% off
            </span>
          )}
          {product.stock <= 0 && (
            <span className="bg-ink px-2.5 py-1 text-[9px] uppercase tracking-[0.18em] text-ivory">
              Sold out
            </span>
          )}
        </div>

        <button
          onClick={() => toggleWishlist(product.slug)}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={saved}
          className="absolute right-2.5 top-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/85 text-ink transition-all hover:bg-ivory hover:text-burgundy"
        >
          <motion.span animate={saved ? { scale: [1, 1.35, 1] } : { scale: 1 }} transition={{ duration: 0.4 }}>
            <HeartIcon size={16} fill={saved ? "#632B32" : "none"} className={saved ? "text-burgundy" : ""} />
          </motion.span>
        </button>

        <div className="absolute inset-x-3 bottom-3 hidden translate-y-2 opacity-0 transition-all duration-500 ease-luxe group-hover:translate-y-0 group-hover:opacity-100 md:block">
          <button
            onClick={() => setQuick(true)}
            className="w-full bg-ivory/95 py-2.5 text-[9.5px] uppercase tracking-[0.24em] text-ink backdrop-blur transition-colors hover:bg-ivory"
          >
            Quick view
          </button>
        </div>
        <button
          onClick={() => setQuick(true)}
          aria-label={`Quick add ${product.name}`}
          className="absolute bottom-2.5 right-2.5 flex h-9 w-9 items-center justify-center rounded-full bg-ivory/90 text-ink md:hidden"
        >
          <PlusIcon size={16} />
        </button>
      </div>

      <div className="mt-3.5">
        <p className="text-[9.5px] uppercase tracking-[0.18em] text-gold">{product.fabric}</p>
        <Link href={`/products/${product.slug}`} className="mt-1 block font-serif text-[17px] leading-tight hover:text-burgundy md:text-[18px]">
          {product.name}
        </Link>
        <div className="mt-1.5 flex items-baseline gap-2">
          <span className="text-[13px]">{inr(product.price)}</span>
          {product.mrp && product.mrp > product.price && (
            <span className="text-[11.5px] text-muted line-through">{inr(product.mrp)}</span>
          )}
        </div>
        <QuickView product={product} open={quick} onClose={() => setQuick(false)} addToBag={addToBag} />
      </div>
    </article>
  );
}

function QuickView({
  product,
  open,
  onClose,
  addToBag,
}: {
  product: Product;
  open: boolean;
  onClose: () => void;
  addToBag: ReturnType<typeof useShop>["addToBag"];
}) {
  const [selection, setSelection] = useState<Record<string, string>>(() => defaultSelection(product));
  const [qty, setQty] = useState(1);
  const resolved = resolveVariant(product, selection);

  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[75] bg-ink/45"
            onClick={onClose}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={`Quick view: ${product.name}`}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-3 bottom-3 z-[76] max-h-[90vh] overflow-y-auto bg-ivory md:inset-x-auto md:left-1/2 md:top-1/2 md:bottom-auto md:w-[820px] md:-translate-x-1/2 md:-translate-y-1/2"
          >
            <button
              onClick={onClose}
              aria-label="Close quick view"
              className="absolute right-3 top-3 z-10 bg-ivory/80 p-2"
            >
              <CloseIcon size={18} />
            </button>
            <div className="grid md:grid-cols-2">
              <div className="relative aspect-[4/5] bg-sand/20">
                <Image src={product.images[0]} alt={product.name} fill sizes="50vw" className="object-cover" />
              </div>
              <div className="p-6 md:p-8">
                <p className="eyebrow text-gold">{product.fabric}</p>
                <h3 className="mt-2 font-serif text-2xl leading-snug md:text-3xl">{product.name}</h3>
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-[15px]">{inr(resolved.price)}</span>
                  {resolved.mrp && resolved.mrp > resolved.price && (
                    <span className="text-[12px] text-muted line-through">{inr(resolved.mrp)}</span>
                  )}
                </div>
                <p className="mt-3 line-clamp-3 text-[12.5px] leading-relaxed text-muted">{product.description}</p>

                {product.variants.map((group) => (
                  <div key={group.name} className="mt-4">
                    <p className="text-[10px] uppercase tracking-[0.18em] text-muted">
                      {group.name}: <span className="text-ink">{selection[group.name] ? group.options.find((o) => o.id === selection[group.name])?.label : ""}</span>
                    </p>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {group.options.map((o) => {
                        const active = selection[group.name] === o.id;
                        return (
                          <button
                            key={o.id}
                            onClick={() => setSelection((s) => ({ ...s, [group.name]: o.id }))}
                            disabled={o.stock <= 0}
                            aria-pressed={active}
                            className={`flex items-center gap-2 border px-2.5 py-1.5 text-[11px] transition-colors ${
                              active ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"
                            } ${o.stock <= 0 ? "opacity-40" : ""}`}
                          >
                            {o.swatch && (
                              <span className="h-3 w-3 rounded-full border border-black/10" style={{ background: o.swatch }} />
                            )}
                            {o.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="mt-5 flex gap-2">
                  <div className="flex items-center border border-line">
                    <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-3 py-2" aria-label="Decrease quantity">−</button>
                    <span className="min-w-8 text-center text-[12px]">{qty}</span>
                    <button onClick={() => setQty((q) => Math.min(q + 1, Math.max(1, resolved.stock))) } className="px-3 py-2" aria-label="Increase quantity">+</button>
                  </div>
                  <button
                    onClick={() => {
                      addToBag({
                        productId: product.id,
                        slug: product.slug,
                        name: product.name,
                        price: resolved.price,
                        mrp: resolved.mrp,
                        image: product.images[0],
                        qty,
                        variant: selection,
                        variantLabel: resolved.label,
                        sku: product.sku,
                        stock: resolved.stock,
                      });
                      onClose();
                    }}
                    disabled={resolved.stock <= 0}
                    className="btn btn-primary flex-1 py-3"
                  >
                    {resolved.stock > 0 ? "Add to bag" : "Sold out"}
                  </button>
                </div>
                <Link href={`/products/${product.slug}`} onClick={onClose} className="mt-3 inline-block text-[10px] uppercase tracking-[0.2em] underline underline-offset-4">
                  Full details
                </Link>
              </div>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
