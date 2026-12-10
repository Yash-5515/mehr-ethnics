import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatDate, inr } from "@/lib/format";
import { CheckIcon, TruckIcon, WhatsAppIcon } from "@/components/ui/Icons";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Order confirmation",
  robots: { index: false, follow: false },
};

const statusSteps: { key: Order["status"]; label: string }[] = [
  { key: "pending", label: "Placed" },
  { key: "confirmed", label: "Confirmed" },
  { key: "packed", label: "Packed" },
  { key: "shipped", label: "Shipped" },
  { key: "delivered", label: "Delivered" },
];

export default async function OrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ number: string }>;
  searchParams: Promise<{ phone?: string; paid?: string }>;
}) {
  const { number } = await params;
  const { phone = "", paid } = await searchParams;
  const db = await readDB();
  const order = db.orders.find((o) => o.number.toUpperCase() === number.toUpperCase());
  if (!order) notFound();

  const user = await getSessionUser();
  const digits = phone.replace(/\D/g, "").slice(-10);
  const authorised =
    (digits.length === 10 && order.customer.phone.endsWith(digits)) ||
    Boolean(user && (order.userId === user.id || order.customer.email === user.email));

  if (!authorised) {
    return (
      <div className="mx-auto max-w-xl px-5 py-20">
        <p className="eyebrow text-gold">Order lookup</p>
        <h1 className="mt-3 font-serif text-4xl">Confirm your details</h1>
        <p className="mt-3 text-[13px] leading-relaxed text-muted">
          For your privacy, enter the mobile number used on order {order.number}.
        </p>
        <form action={`/order/${order.number}`} method="get" className="mt-6 flex gap-2">
          <input name="phone" inputMode="numeric" placeholder="10-digit mobile number" aria-label="Mobile number" className="field" required />
          <button className="btn btn-primary whitespace-nowrap">View order</button>
        </form>
        <p className="mt-4 text-[11.5px] text-muted">
          Or <Link href="/track-order" className="underline underline-offset-2">track your order</Link>.
        </p>
      </div>
    );
  }

  const currentIndex = statusSteps.findIndex((s) => s.key === order.status);
  const paymentLabel =
    order.payment.method === "cod"
      ? order.payment.status === "paid"
        ? "Paid (COD collected)"
        : "Cash on Delivery — payable at delivery"
      : order.payment.status === "paid"
        ? "Paid online"
        : order.payment.status === "failed"
          ? "Payment failed"
          : "Payment pending";

  return (
    <div className="mx-auto max-w-4xl px-5 py-12 md:py-16">
      <div className="text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full border border-gold text-gold">
          <CheckIcon size={24} />
        </span>
        <h1 className="mt-5 font-serif text-[34px] leading-tight md:text-[44px]">
          {paid === "1" ? "Payment received. Thank you." : "Thank you for your order."}
        </h1>
        <p className="mt-3 text-[13px] text-muted">
          Order <span className="text-ink">{order.number}</span> · placed {formatDate(order.createdAt)}
        </p>
        <p className="mx-auto mt-2 max-w-md text-[12px] leading-relaxed text-muted">
          A confirmation has been prepared for {order.customer.email}. We will message you
          on WhatsApp when your parcel leaves Jaipur.
        </p>
      </div>

      <div className="mt-10 border border-line bg-cream/50 p-5 md:p-7">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Status</p>
          <p className={`text-[12px] ${order.payment.status === "paid" || order.payment.status === "cod_due" ? "text-forest" : "text-burgundy"}`}>
            {paymentLabel}
          </p>
        </div>
        {order.status === "cancelled" ? (
          <p className="mt-4 font-serif text-2xl text-burgundy">This order was cancelled.</p>
        ) : (
          <ol className="mt-4 flex items-center">
            {statusSteps.map((step, i) => {
              const done = i <= currentIndex;
              return (
                <li key={step.key} className="flex flex-1 items-center last:flex-none">
                  <div className="flex flex-col items-center gap-2">
                    <span className={`flex h-6 w-6 items-center justify-center rounded-full border text-[9px] ${done ? "border-forest bg-forest text-ivory" : "border-line text-muted"}`}>
                      {done ? <CheckIcon size={11} /> : i + 1}
                    </span>
                    <span className={`text-[8.5px] uppercase tracking-[0.14em] ${done ? "text-ink" : "text-muted"}`}>{step.label}</span>
                  </div>
                  {i < statusSteps.length - 1 && <span className={`mx-2 h-px flex-1 self-start mt-3 ${i < currentIndex ? "bg-forest" : "bg-line"}`} />}
                </li>
              );
            })}
          </ol>
        )}
        <p className="mt-5 flex items-center gap-2 text-[12px] text-muted">
          <TruckIcon size={15} className="text-gold" /> Estimated delivery: {order.delivery.estimate || "4–7 working days"}
        </p>
        {order.trackingNote && <p className="mt-1 text-[12px] text-ink">Tracking: {order.trackingNote}</p>}
      </div>

      <div className="mt-8 grid gap-8 md:grid-cols-2">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Items</p>
          <ul className="mt-3 divide-y divide-line">
            {order.items.map((item) => (
              <li key={item.slug + item.variantLabel} className="flex gap-3 py-3">
                <div className="relative h-[86px] w-[68px] shrink-0 overflow-hidden bg-sand/20">
                  <Image src={item.image} alt={item.name} fill sizes="68px" className="object-cover" />
                </div>
                <div className="flex-1">
                  <Link href={`/products/${item.slug}`} className="font-serif text-[16px] leading-snug hover:text-burgundy">{item.name}</Link>
                  <p className="mt-0.5 text-[10px] uppercase tracking-[0.12em] text-muted">{item.variantLabel}</p>
                  <p className="text-[11px] text-muted">Qty {item.qty} · {inr(item.price)}</p>
                </div>
                <span className="text-[12.5px]">{inr(item.price * item.qty)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted">Delivery address</p>
          <address className="mt-3 space-y-0.5 text-[12.5px] not-italic leading-relaxed text-ink/80">
            <p>{order.customer.name}</p>
            <p>{order.address.line1}</p>
            {order.address.line2 && <p>{order.address.line2}</p>}
            <p>{order.address.city}, {order.address.state} {order.address.pincode}</p>
            <p>{order.customer.phone}</p>
            <p>{order.customer.email}</p>
          </address>

          <div className="mt-6 space-y-2 border-t border-line pt-4 text-[12.5px]">
            <div className="flex justify-between"><span className="text-muted">Subtotal</span><span>{inr(order.subtotal)}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-forest"><span>Discount {order.couponCode ? `(${order.couponCode})` : ""}</span><span>− {inr(order.discount)}</span></div>}
            <div className="flex justify-between"><span className="text-muted">Delivery</span><span>{order.shipping === 0 ? "Free" : inr(order.shipping)}</span></div>
            {order.codFee > 0 && <div className="flex justify-between"><span className="text-muted">COD handling</span><span>{inr(order.codFee)}</span></div>}
            <div className="flex justify-between border-t border-line pt-2 text-[14px]"><span>Total</span><span>{inr(order.total)}</span></div>
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/sarees" className="btn btn-dark-outline">Continue shopping</Link>
        <a
          href={`https://wa.me/${db.content.whatsapp}?text=${encodeURIComponent(`Hello Mehr Ethnics, I would like help with order ${order.number}.`)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="btn bg-forest text-ivory hover:bg-forest/90"
        >
          <WhatsAppIcon size={15} /> Ask about this order
        </a>
      </div>
    </div>
  );
}
