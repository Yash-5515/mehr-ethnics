"use client";

import Image from "next/image";
import Link from "next/link";
import { useShop } from "@/components/providers/ShopProvider";
import { inr } from "@/lib/format";
import { CloseIcon, MinusIcon, PlusIcon, TruckIcon, ShieldIcon, LeafIcon } from "@/components/ui/Icons";

export function CartView() {
  const { bag, setQty, removeFromBag, subtotal, hydrated } = useShop();

  if (!hydrated) {
    return <div className="mt-10 h-40 animate-pulse bg-cream" aria-hidden />;
  }

  if (bag.length === 0) {
    return (
      <div className="mt-10 border border-line bg-cream/50 px-6 py-16 text-center">
        <p className="font-serif text-3xl">Your bag is empty.</p>
        <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-muted">
          Choose a handloom saree from the Kota Doria and Chanderi edits, or a hand-block
          printed set for the bed.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link href="/sarees" className="btn btn-primary">Explore Sarees</Link>
          <Link href="/home-furnishings" className="btn btn-dark-outline">Home Furnishings</Link>
        </div>
      </div>
    );
  }

  const freeGap = Math.max(0, 1999 - subtotal);

  return (
    <div className="mt-8 grid gap-10 md:grid-cols-12 md:gap-14">
      <div className="md:col-span-8">
        <div className="hidden border-b border-line pb-2 text-[9.5px] uppercase tracking-[0.18em] text-muted md:grid md:grid-cols-12">
          <span className="col-span-6">Piece</span>
          <span className="col-span-2">Price</span>
          <span className="col-span-2 text-center">Qty</span>
          <span className="col-span-2 text-right">Total</span>
        </div>
        <ul className="divide-y divide-line">
          {bag.map((line) => (
            <li key={line.key} className="grid grid-cols-1 gap-4 py-5 md:grid-cols-12 md:items-center">
              <div className="col-span-6 flex gap-4">
                <Link href={`/products/${line.slug}`} className="relative h-[130px] w-[100px] shrink-0 overflow-hidden bg-sand/20">
                  <Image src={line.image} alt={line.name} fill sizes="100px" className="object-cover" />
                </Link>
                <div>
                  <Link href={`/products/${line.slug}`} className="font-serif text-[18px] leading-snug hover:text-burgundy">
                    {line.name}
                  </Link>
                  {line.variantLabel && (
                    <p className="mt-1 text-[10.5px] uppercase tracking-[0.14em] text-muted">{line.variantLabel}</p>
                  )}
                  <p className="mt-1 text-[10.5px] text-muted">SKU {line.sku}</p>
                  <button
                    onClick={() => removeFromBag(line.key)}
                    className="mt-3 flex items-center gap-1.5 text-[10px] uppercase tracking-[0.16em] text-muted hover:text-burgundy"
                  >
                    <CloseIcon size={11} /> Remove
                  </button>
                </div>
              </div>
              <div className="col-span-2 text-[13px]">{inr(line.price)}</div>
              <div className="col-span-2">
                <div className="inline-flex items-center border border-line">
                  <button onClick={() => setQty(line.key, line.qty - 1)} aria-label="Decrease quantity" className="px-2.5 py-2">
                    <MinusIcon size={12} />
                  </button>
                  <span className="min-w-7 text-center text-[12.5px]">{line.qty}</span>
                  <button onClick={() => setQty(line.key, line.qty + 1)} aria-label="Increase quantity" className="px-2.5 py-2">
                    <PlusIcon size={12} />
                  </button>
                </div>
              </div>
              <div className="col-span-2 text-[13px] md:text-right">{inr(line.price * line.qty)}</div>
            </li>
          ))}
        </ul>
        <Link href="/sarees" className="mt-6 inline-block border-b border-ink pb-1 text-[10px] uppercase tracking-[0.2em]">
          Continue shopping
        </Link>
      </div>

      <aside className="md:col-span-4">
        <div className="border border-line bg-cream/60 p-6">
          <p className="font-serif text-2xl">Order summary</p>
          <div className="mt-5 space-y-2.5 text-[13px]">
            <div className="flex justify-between">
              <span className="text-muted">Subtotal</span>
              <span>{inr(subtotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Delivery</span>
              <span className="text-forest">Calculated at checkout</span>
            </div>
          </div>
          <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
            <span className="text-[11px] uppercase tracking-[0.18em]">Estimated total</span>
            <span className="text-[18px]">{inr(subtotal)}</span>
          </div>
          <Link href="/checkout" className="btn btn-primary mt-5 w-full">Proceed to checkout</Link>
          <p className="mt-3 flex items-center gap-2 text-[10.5px] text-muted">
            <TruckIcon size={13} />
            {freeGap > 0 ? `Add ${inr(freeGap)} for free Jaipur delivery` : "Free Jaipur delivery applied"}
          </p>
        </div>
        <ul className="mt-5 space-y-3 text-[11px] text-muted">
          <li className="flex items-center gap-2"><ShieldIcon size={14} className="text-gold" /> Secure payment · UPI, cards, net banking</li>
          <li className="flex items-center gap-2"><TruckIcon size={14} className="text-gold" /> Jaipur delivery in 1–2 working days</li>
          <li className="flex items-center gap-2"><LeafIcon size={14} className="text-gold" /> 7-day returns on unused pieces</li>
        </ul>
      </aside>
    </div>
  );
}
