"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useShop } from "@/components/providers/ShopProvider";
import { inr } from "@/lib/format";
import { CheckIcon, ShieldIcon, TruckIcon } from "@/components/ui/Icons";

type Quote = {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  coupon?: string;
  codAvailable: boolean;
  codCharge: number;
  delivery: { serviceable: boolean; message: string; estimate: string; zone: "local" | "national" };
  error?: string;
};

type RzpResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void };
  }
}

export function CheckoutFlow({
  user,
  codNote,
  razorpayConfigured,
}: {
  user: { name: string; email: string; phone: string } | null;
  codNote: string;
  razorpayConfigured: boolean;
}) {
  const { bag, subtotal, clearBag, hydrated, notify } = useShop();
  const router = useRouter();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    line1: "",
    line2: "",
    city: "Jaipur",
    state: "Rajasthan",
    pincode: "",
    notes: "",
  });
  const [couponInput, setCouponInput] = useState("");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [quoting, setQuoting] = useState(false);
  const [method, setMethod] = useState<"razorpay" | "cod">(razorpayConfigured ? "razorpay" : "cod");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const items = useMemo(
    () => bag.map((l) => ({ productId: l.productId, qty: l.qty, variant: l.variant })),
    [bag],
  );

  const refreshQuote = useCallback(
    async (code?: string) => {
      if (items.length === 0) return;
      setQuoting(true);
      try {
        const res = await fetch("/api/orders/quote", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ items, pin: form.pincode, couponCode: code }),
        });
        const data = await res.json();
        if (!res.ok) {
          setQuote(null);
          if (form.pincode.length === 6) setError(data.error || "This PIN code is not serviceable.");
          return;
        }
        setQuote(data);
        setError("");
        if (!data.codAvailable && method === "cod") setMethod(razorpayConfigured ? "razorpay" : "cod");
      } catch {
        setQuote(null);
      } finally {
        setQuoting(false);
      }
    },
    [items, form.pincode, method, razorpayConfigured],
  );

  useEffect(() => {
    if (!hydrated) return;
    if (form.pincode.length === 6) {
      void refreshQuote(quote?.coupon);
    } else {
      setQuote(null);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hydrated, form.pincode, items]);

  async function applyCoupon(e: React.FormEvent) {
    e.preventDefault();
    if (!couponInput.trim()) return;
    await refreshQuote(couponInput.trim());
  }

  async function placeOrder() {
    setError("");
    setPlacing(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items,
          customer: { name: form.name, email: form.email, phone: form.phone },
          address: {
            line1: form.line1,
            line2: form.line2,
            city: form.city,
            state: form.state,
            pincode: form.pincode,
            notes: form.notes,
          },
          couponCode: quote?.coupon,
          paymentMethod: method,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not place the order.");

      if (method === "cod" || !data.razorpay) {
        clearBag();
        router.push(`/order/${data.order.number}?phone=${form.phone}`);
        return;
      }

      if (!window.Razorpay) throw new Error("Payment window could not load. Check your connection.");

      const rzp = new window.Razorpay({
        key: data.razorpay.key,
        amount: data.razorpay.amount,
        currency: "INR",
        name: "Mehr Ethnics",
        description: data.razorpay.description,
        order_id: data.razorpay.id,
        prefill: data.razorpay.prefill,
        theme: { color: "#632B32" },
        handler: async (response: RzpResponse) => {
          const verify = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const result = await verify.json();
          if (verify.ok) {
            clearBag();
            router.push(`/order/${data.order.number}?phone=${form.phone}&paid=1`);
          } else {
            setError(result.error || "Payment could not be verified. Contact us with your order number.");
            router.push(`/order/${data.order.number}?phone=${form.phone}`);
          }
        },
        modal: {
          ondismiss: () => {
            setError("Payment was not completed. Your order is saved as pending — you can retry or contact us on WhatsApp.");
            setPlacing(false);
          },
        },
      });
      rzp.open();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
      setPlacing(false);
    }
  }

  if (!hydrated) return <div className="mt-10 h-60 animate-pulse bg-cream" aria-hidden />;

  if (bag.length === 0) {
    return (
      <div className="mt-10 border border-line bg-cream/50 px-6 py-16 text-center">
        <p className="font-serif text-3xl">There is nothing to check out yet.</p>
        <Link href="/sarees" className="btn btn-primary mt-6">Explore Sarees</Link>
      </div>
    );
  }

  const shipping = quote?.shipping ?? 0;
  const discount = quote?.discount ?? 0;
  const codFee = method === "cod" ? quote?.codCharge ?? 0 : 0;
  const total = quote ? quote.subtotal - discount + shipping + codFee : subtotal;

  return (
    <>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <div className="mt-8 grid gap-10 md:grid-cols-12 md:gap-14">
        <div className="md:col-span-7">
          <section className="border-t border-line pt-6">
            <h2 className="font-serif text-2xl">1 · Contact</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input className="field" placeholder="Full name" aria-label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <input className="field" type="tel" placeholder="Mobile number (10 digits)" aria-label="Mobile number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
              <input className="field sm:col-span-2" type="email" placeholder="Email address" aria-label="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            </div>
            {!user && (
              <p className="mt-3 text-[11px] text-muted">
                Checking out as a guest.{" "}
                <Link href="/login?next=/checkout" className="underline underline-offset-2 hover:text-ink">Sign in</Link>{" "}
                to keep your order history.
              </p>
            )}
          </section>

          <section className="mt-8 border-t border-line pt-6">
            <h2 className="font-serif text-2xl">2 · Delivery address</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <input className="field sm:col-span-2" placeholder="House / building, street" aria-label="Address line 1" value={form.line1} onChange={(e) => setForm({ ...form, line1: e.target.value })} />
              <input className="field sm:col-span-2" placeholder="Area, landmark (optional)" aria-label="Address line 2" value={form.line2} onChange={(e) => setForm({ ...form, line2: e.target.value })} />
              <input className="field" placeholder="City" aria-label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              <input className="field" placeholder="State" aria-label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
              <input className="field" inputMode="numeric" placeholder="PIN code" aria-label="PIN code" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value.replace(/\D/g, "").slice(0, 6) })} />
              <input className="field" placeholder="Delivery note (optional)" aria-label="Delivery note" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
            </div>
            {quoting && <p className="mt-3 text-[11px] uppercase tracking-[0.16em] text-muted">Checking delivery…</p>}
            {quote && (
              <p className="mt-3 flex items-start gap-2 text-[12px] text-forest">
                <CheckIcon size={14} className="mt-0.5" />
                {quote.delivery.message}
              </p>
            )}
            {!quote && form.pincode.length === 6 && error && (
              <p className="mt-3 text-[12px] text-burgundy">{error}</p>
            )}
          </section>

          <section className="mt-8 border-t border-line pt-6">
            <h2 className="font-serif text-2xl">3 · Payment</h2>
            <div className="mt-4 space-y-2">
              <label className={`flex cursor-pointer items-start gap-3 border p-4 ${method === "razorpay" ? "border-ink" : "border-line"}`}>
                <input type="radio" name="pay" checked={method === "razorpay"} onChange={() => setMethod("razorpay")} className="mt-1 accent-[#632B32]" />
                <span>
                  <span className="block text-[13px]">Pay online — UPI, cards, net banking</span>
                  <span className="mt-1 block text-[11px] text-muted">
                    Secured by Razorpay. Payment is confirmed by the gateway, never simulated.
                  </span>
                  {!razorpayConfigured && (
                    <span className="mt-1 block text-[11px] text-burgundy">
                      Razorpay keys are not set on this deployment. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to enable.
                    </span>
                  )}
                </span>
              </label>
              <label className={`flex cursor-pointer items-start gap-3 border p-4 ${method === "cod" ? "border-ink" : "border-line"} ${quote && !quote.codAvailable ? "opacity-50" : ""}`}>
                <input type="radio" name="pay" checked={method === "cod"} disabled={Boolean(quote && !quote.codAvailable)} onChange={() => setMethod("cod")} className="mt-1 accent-[#632B32]" />
                <span>
                  <span className="block text-[13px]">
                    Cash on Delivery {quote?.codAvailable ? `(+${inr(quote.codCharge)})` : ""}
                  </span>
                  <span className="mt-1 block text-[11px] text-muted">
                    {quote && !quote.codAvailable
                      ? "Not available for this PIN code."
                      : "Pay in cash when the parcel reaches you. Enter a Jaipur PIN code to check."}
                  </span>
                </span>
              </label>
            </div>
            <p className="mt-3 text-[10.5px] text-muted">{codNote}</p>
          </section>
        </div>

        <aside className="md:col-span-5">
          <div className="border border-line bg-cream/60 p-6 md:sticky md:top-24">
            <p className="font-serif text-2xl">Your order</p>
            <ul className="mt-4 max-h-64 space-y-3 overflow-y-auto pr-1">
              {bag.map((l) => (
                <li key={l.key} className="flex gap-3">
                  <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-sand/20">
                    <Image src={l.image} alt={l.name} fill sizes="48px" className="object-cover" />
                  </div>
                  <div className="flex-1 text-[12px]">
                    <p className="leading-snug">{l.name}</p>
                    <p className="text-[10px] uppercase tracking-[0.12em] text-muted">
                      {l.variantLabel} · Qty {l.qty}
                    </p>
                  </div>
                  <span className="text-[12px]">{inr(l.price * l.qty)}</span>
                </li>
              ))}
            </ul>

            <form onSubmit={applyCoupon} className="mt-5 flex gap-2 border-t border-line pt-4">
              <input
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                placeholder="Coupon code"
                aria-label="Coupon code"
                className="field h-10 flex-1 py-0 text-[12px] uppercase tracking-widest"
              />
              <button type="submit" className="border border-ink px-4 text-[10px] uppercase tracking-[0.18em]">Apply</button>
            </form>
            {quote?.coupon && <p className="mt-2 text-[11px] text-forest">Coupon {quote.coupon} applied.</p>}

            <div className="mt-4 space-y-2 border-t border-line pt-4 text-[12.5px]">
              <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{inr(quote?.subtotal ?? subtotal)}</span></div>
              {discount > 0 && <div className="flex justify-between text-forest"><span>Discount</span><span>− {inr(discount)}</span></div>}
              <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{shipping === 0 ? "Free" : inr(shipping)}</span></div>
              {codFee > 0 && <div className="flex justify-between"><span className="text-muted">COD handling</span><span>{inr(codFee)}</span></div>}
            </div>
            <div className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
              <span className="text-[11px] uppercase tracking-[0.18em]">Total</span>
              <span className="text-[20px]">{inr(total)}</span>
            </div>

            <button
              onClick={placeOrder}
              disabled={placing || !quote?.delivery.serviceable}
              className="btn btn-primary mt-5 w-full"
            >
              {placing
                ? "Please wait…"
                : method === "cod"
                  ? "Place order · Cash on Delivery"
                  : `Pay ${inr(total)} securely`}
            </button>
            {!quote?.delivery.serviceable && (
              <p className="mt-2 text-[11px] text-muted">Enter a serviceable PIN code to continue.</p>
            )}
            {error && <p className="mt-3 text-[11.5px] leading-relaxed text-burgundy">{error}</p>}
            <ul className="mt-4 space-y-2 text-[10.5px] text-muted">
              <li className="flex items-center gap-2"><ShieldIcon size={13} className="text-gold" /> Your payment details are handled by Razorpay</li>
              <li className="flex items-center gap-2"><TruckIcon size={13} className="text-gold" /> Dispatch from Jaipur, Monday to Saturday</li>
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
