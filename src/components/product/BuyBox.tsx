"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/components/providers/ShopProvider";
import { defaultSelection, resolveVariant } from "@/lib/pricing";
import { inr, pct } from "@/lib/format";
import type { Product } from "@/lib/types";
import { HeartIcon, CheckIcon, TruckIcon, MinusIcon, PlusIcon } from "@/components/ui/Icons";
import type { DeliveryCheck } from "@/lib/delivery";

export function BuyBox({ product }: { product: Product }) {
  const router = useRouter();
  const { addToBag, toggleWishlist, inWishlist, notify } = useShop();
  const [selection, setSelection] = useState<Record<string, string>>(() => defaultSelection(product));
  const [qty, setQty] = useState(1);
  const [pin, setPin] = useState("");
  const [check, setCheck] = useState<DeliveryCheck | null>(null);
  const [checking, setChecking] = useState(false);
  const resolved = resolveVariant(product, selection);
  const discount = resolved.mrp ? pct(resolved.mrp, resolved.price) : 0;
  const saved = inWishlist(product.slug);

  const add = (goToCheckout = false) => {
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
    if (goToCheckout) router.push("/checkout");
  };

  async function checkPin(e: React.FormEvent) {
    e.preventDefault();
    setChecking(true);
    try {
      const res = await fetch("/api/delivery/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin, subtotal: resolved.price * qty }),
      });
      setCheck(await res.json());
    } catch {
      notify("Could not check this PIN code. Please try again.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <div>
      <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.18em] text-gold">
        <span>{product.fabric}</span>
        <span className="h-px w-6 bg-gold/50" />
        <span className="text-muted">SKU {product.sku}</span>
      </div>

      <h1 className="mt-3 font-serif text-[30px] leading-[1.08] md:text-[40px]">{product.name}</h1>

      <div className="mt-3 flex flex-wrap items-baseline gap-3">
        <span className="text-[19px]">{inr(resolved.price)}</span>
        {resolved.mrp && resolved.mrp > resolved.price && (
          <>
            <span className="text-[13px] text-muted line-through">{inr(resolved.mrp)}</span>
            <span className="text-[12px] text-burgundy">{discount}% off</span>
          </>
        )}
        <span className="text-[11px] text-muted">Inclusive of all taxes</span>
      </div>

      <p className="mt-5 text-[13px] leading-[1.85] text-ink/75">{product.description}</p>

      {product.variants.map((group) => (
        <div key={group.name} className="mt-6">
          <div className="flex items-baseline justify-between">
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">{group.name}</p>
            <p className="text-[11px] text-ink">
              {group.options.find((o) => o.id === selection[group.name])?.label}
            </p>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {group.options.map((o) => {
              const active = selection[group.name] === o.id;
              const out = o.stock <= 0;
              return (
                <button
                  key={o.id}
                  onClick={() => {
                    setSelection((s) => ({ ...s, [group.name]: o.id }));
                    setQty(1);
                  }}
                  disabled={out}
                  aria-pressed={active}
                  className={`flex items-center gap-2 border px-3 py-2 text-[11.5px] transition-colors ${
                    active ? "border-ink bg-ink text-ivory" : "border-line hover:border-ink"
                  } ${out ? "line-through opacity-40" : ""}`}
                >
                  {o.swatch && <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ background: o.swatch }} />}
                  {o.label}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      <p className="mt-5 text-[11px] uppercase tracking-[0.16em]">
        {resolved.stock > 0 ? (
          resolved.stock <= 5 ? (
            <span className="text-burgundy">Only {resolved.stock} left</span>
          ) : (
            <span className="text-forest">In stock · ready to dispatch</span>
          )
        ) : (
          <span className="text-muted">Sold out</span>
        )}
      </p>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <div className="flex items-center border border-line">
          <button onClick={() => setQty((q) => Math.max(1, q - 1))} aria-label="Decrease quantity" className="px-3.5 py-3">
            <MinusIcon size={13} />
          </button>
          <span className="min-w-9 text-center text-[13px]">{qty}</span>
          <button
            onClick={() => setQty((q) => Math.min(q + 1, Math.max(1, resolved.stock)))}
            aria-label="Increase quantity"
            className="px-3.5 py-3"
          >
            <PlusIcon size={13} />
          </button>
        </div>
        <button onClick={() => add(false)} disabled={resolved.stock <= 0} className="btn btn-dark-outline flex-1 py-3">
          Add to bag
        </button>
        <button onClick={() => add(true)} disabled={resolved.stock <= 0} className="btn btn-primary flex-1 py-3">
          Buy now
        </button>
      </div>

      <button
        onClick={() => toggleWishlist(product.slug)}
        className="mt-3 flex items-center gap-2 text-[10.5px] uppercase tracking-[0.18em] text-muted hover:text-burgundy"
      >
        <HeartIcon size={14} fill={saved ? "#632B32" : "none"} className={saved ? "text-burgundy" : ""} />
        {saved ? "Saved to wishlist" : "Save to wishlist"}
      </button>

      <div className="mt-7 border border-line bg-cream/60 p-4">
        <p className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em]">
          <TruckIcon size={15} className="text-gold" /> Check delivery
        </p>
        <form onSubmit={checkPin} className="mt-3 flex gap-2">
          <input
            value={pin}
            onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
            inputMode="numeric"
            placeholder="Enter 6-digit PIN code"
            aria-label="Delivery PIN code"
            className="field h-11 flex-1 py-0"
          />
          <button type="submit" disabled={checking} className="btn btn-dark-outline h-11 px-5 py-0">
            {checking ? "…" : "Check"}
          </button>
        </form>
        {check && (
          <div className="mt-3 text-[12px] leading-relaxed">
            <p className={check.serviceable ? "flex items-start gap-2 text-forest" : "text-burgundy"}>
              {check.serviceable && <CheckIcon size={14} className="mt-0.5 shrink-0" />}
              {check.message}
            </p>
            {check.serviceable && (
              <p className="mt-1.5 text-muted">
                Delivery: {check.charge === 0 ? "Free" : inr(check.charge)} ·{" "}
                {check.codAvailable ? `COD available (+${inr(check.codCharge)})` : "Prepaid only"}
              </p>
            )}
          </div>
        )}
        <p className="mt-2 text-[10.5px] text-muted">
          Local Jaipur delivery in 1–2 days · Pan-India in 4–7 days
        </p>
      </div>

      <Accordion
        items={[
          { title: "Material & composition", body: product.material },
          { title: "Size & dimensions", body: product.dimensions },
          { title: "Care instructions", body: product.care },
          {
            title: "Delivery & returns",
            body:
              "Free Jaipur delivery above ₹1,999. Pan-India shipping ₹149, free above ₹4,999. Unused, unwashed pieces with tags intact can be returned within 7 days of delivery.",
          },
        ]}
      />

      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center justify-between gap-3 border-t border-line bg-ivory/95 px-4 py-3 backdrop-blur md:hidden">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] text-muted">{resolved.label || product.fabric}</p>
          <p className="text-[14px]">{inr(resolved.price)}</p>
        </div>
        <button onClick={() => add(false)} disabled={resolved.stock <= 0} className="btn btn-primary px-6 py-3">
          {resolved.stock > 0 ? "Add to bag" : "Sold out"}
        </button>
      </div>
    </div>
  );
}

function Accordion({ items }: { items: { title: string; body: string }[] }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="mt-8 border-t border-line">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={item.title} className="border-b border-line">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              aria-expanded={isOpen}
              className="flex w-full items-center justify-between py-4 text-left"
            >
              <span className="text-[10.5px] uppercase tracking-[0.18em]">{item.title}</span>
              <span className="text-lg leading-none text-muted">{isOpen ? "−" : "+"}</span>
            </button>
            <div className={`overflow-hidden transition-all duration-500 ${isOpen ? "max-h-96 pb-4" : "max-h-0"}`}>
              <p className="text-[12.5px] leading-[1.8] text-muted">{item.body}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
