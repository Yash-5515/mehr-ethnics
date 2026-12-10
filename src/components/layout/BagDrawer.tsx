"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/components/providers/ShopProvider";
import { CloseIcon, MinusIcon, PlusIcon, TruckIcon } from "@/components/ui/Icons";
import { inr } from "@/lib/format";

export function BagDrawer() {
  const { bag, bagOpen, setBagOpen, setQty, removeFromBag, subtotal, count } = useShop();
  const freeGap = Math.max(0, 1999 - subtotal);

  return (
    <AnimatePresence>
      {bagOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBagOpen(false)}
            className="fixed inset-0 z-[70] bg-ink/40 backdrop-blur-[2px]"
            aria-hidden
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Shopping bag"
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-0 top-0 z-[71] flex h-full w-full max-w-[440px] flex-col bg-ivory"
          >
            <div className="flex items-center justify-between border-b border-line px-6 py-5">
              <div>
                <p className="eyebrow text-gold">Your selection</p>
                <h2 className="mt-1 font-serif text-2xl">Bag ({count})</h2>
              </div>
              <button onClick={() => setBagOpen(false)} aria-label="Close bag" className="p-2 -mr-2">
                <CloseIcon size={20} />
              </button>
            </div>

            {bag.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center gap-4 px-8 text-center">
                <p className="font-serif text-2xl">Your bag is empty.</p>
                <p className="text-[13px] leading-relaxed text-muted">
                  Begin with a Kota Doria saree or a hand-block printed bedsheet.
                </p>
                <Link href="/sarees" onClick={() => setBagOpen(false)} className="btn btn-primary mt-2">
                  Explore Sarees
                </Link>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto px-6">
                  <ul className="divide-y divide-line">
                    {bag.map((line) => (
                      <li key={line.key} className="flex gap-4 py-5">
                        <Link
                          href={`/products/${line.slug}`}
                          onClick={() => setBagOpen(false)}
                          className="relative h-[104px] w-[80px] shrink-0 overflow-hidden bg-sand/30"
                        >
                          <Image src={line.image} alt={line.name} fill sizes="80px" className="object-cover" />
                        </Link>
                        <div className="flex flex-1 flex-col">
                          <div className="flex justify-between gap-3">
                            <Link
                              href={`/products/${line.slug}`}
                              onClick={() => setBagOpen(false)}
                              className="font-serif text-[15px] leading-snug hover:text-burgundy"
                            >
                              {line.name}
                            </Link>
                            <button
                              onClick={() => removeFromBag(line.key)}
                              aria-label={`Remove ${line.name}`}
                              className="text-muted hover:text-burgundy"
                            >
                              <CloseIcon size={14} />
                            </button>
                          </div>
                          {line.variantLabel && (
                            <p className="mt-1 text-[10.5px] uppercase tracking-[0.14em] text-muted">
                              {line.variantLabel}
                            </p>
                          )}
                          <div className="mt-auto flex items-center justify-between pt-3">
                            <div className="flex items-center border border-line">
                              <button
                                onClick={() => setQty(line.key, line.qty - 1)}
                                aria-label="Decrease quantity"
                                className="px-2 py-1.5"
                              >
                                <MinusIcon size={12} />
                              </button>
                              <span className="min-w-7 text-center text-[12px]">{line.qty}</span>
                              <button
                                onClick={() => setQty(line.key, line.qty + 1)}
                                aria-label="Increase quantity"
                                className="px-2 py-1.5"
                              >
                                <PlusIcon size={12} />
                              </button>
                            </div>
                            <span className="text-[13px]">{inr(line.price * line.qty)}</span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="border-t border-line px-6 py-5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span>Subtotal</span>
                    <span>{inr(subtotal)}</span>
                  </div>
                  <p className="mt-2 flex items-center gap-2 text-[11px] text-muted">
                    <TruckIcon size={14} />
                    {freeGap > 0
                      ? `Add ${inr(freeGap)} more for free Jaipur delivery`
                      : "Free Jaipur delivery unlocked"}
                  </p>
                  <Link href="/cart" onClick={() => setBagOpen(false)} className="btn btn-primary mt-4 w-full">
                    View Bag
                  </Link>
                  <Link
                    href="/checkout"
                    onClick={() => setBagOpen(false)}
                    className="btn btn-dark-outline mt-2 w-full"
                  >
                    Checkout
                  </Link>
                  <p className="mt-3 text-center text-[10px] uppercase tracking-[0.16em] text-muted">
                    Secure payments · COD available in Jaipur
                  </p>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
