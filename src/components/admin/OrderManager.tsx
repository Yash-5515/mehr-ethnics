"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Label } from "./ui";
import { formatDate, inr } from "@/lib/format";
import type { Order, OrderStatus } from "@/lib/types";

const statuses: OrderStatus[] = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];

export function OrderManager({ orders, focus }: { orders: Order[]; focus?: string }) {
  const router = useRouter();
  const [selected, setSelected] = useState<Order | null>(
    orders.find((o) => o.id === focus) || (orders.length === 1 ? orders[0] : null),
  );
  const [status, setStatus] = useState<OrderStatus | "">("");
  const [tracking, setTracking] = useState("");
  const [payment, setPayment] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function update(extra: Record<string, unknown> = {}) {
    if (!selected) return;
    setBusy(true);
    setMsg("");
    try {
      const res = await fetch("/api/admin/orders", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: selected.id,
          status: status || undefined,
          trackingNote: tracking || undefined,
          paymentStatus: payment || undefined,
          ...extra,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not update order.");
      setMsg("Order updated.");
      setSelected(data.order);
      setTracking("");
      setPayment("");
      router.refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not update order.");
    } finally {
      setBusy(false);
    }
  }

  if (orders.length === 0) {
    return (
      <Card title="Orders">
        <p className="py-8 text-center text-[12px] text-[#6B6560]">
          No orders yet. Live orders appear here with payment status and fulfilment controls.
        </p>
      </Card>
    );
  }

  if (selected) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-serif text-[26px]">Order {selected.number}</h1>
          <button onClick={() => setSelected(null)} className="text-[10px] uppercase tracking-[0.16em] underline underline-offset-4">All orders</button>
        </div>

        <div className="grid gap-4 lg:grid-cols-3">
          <Card title="Items" actions={<span className="text-[11px] text-[#6B6560]">{formatDate(selected.createdAt)}</span>}>
            <ul className="space-y-2.5">
              {selected.items.map((i) => (
                <li key={i.slug + i.variantLabel} className="flex justify-between gap-3 border-b border-[#292724]/10 pb-2 text-[12px]">
                  <div>
                    <p>{i.name}</p>
                    <p className="text-[10px] text-[#6B6560]">{i.variantLabel} · Qty {i.qty} · {i.sku}</p>
                  </div>
                  <span>{inr(i.price * i.qty)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-3 space-y-1 text-[12px]">
              <p className="flex justify-between"><span className="text-[#6B6560]">Subtotal</span><span>{inr(selected.subtotal)}</span></p>
              {selected.discount > 0 && <p className="flex justify-between text-[#303B32]"><span>Discount</span><span>− {inr(selected.discount)}</span></p>}
              <p className="flex justify-between"><span className="text-[#6B6560]">Delivery</span><span>{selected.shipping === 0 ? "Free" : inr(selected.shipping)}</span></p>
              {selected.codFee > 0 && <p className="flex justify-between"><span className="text-[#6B6560]">COD fee</span><span>{inr(selected.codFee)}</span></p>}
              <p className="flex justify-between border-t border-[#292724]/10 pt-1 text-[13px]"><span>Total</span><span>{inr(selected.total)}</span></p>
            </div>
          </Card>

          <Card title="Customer & delivery">
            <address className="space-y-0.5 text-[12px] not-italic leading-relaxed">
              <p>{selected.customer.name}</p>
              <p>{selected.address.line1}</p>
              {selected.address.line2 && <p>{selected.address.line2}</p>}
              <p>{selected.address.city}, {selected.address.state} {selected.address.pincode}</p>
              <p>{selected.customer.phone}</p>
              <p>{selected.customer.email}</p>
              {selected.address.notes && <p className="text-[#6B6560]">Note: {selected.address.notes}</p>}
            </address>
            <p className="mt-3 text-[11px] text-[#6B6560]">
              {selected.delivery.zone} · {selected.delivery.estimate}
            </p>
            <p className="mt-2 text-[11px]">
              Payment: <span className="capitalize">{selected.payment.method}</span> ·{" "}
              <span className={selected.payment.status === "paid" ? "text-[#303B32]" : "text-[#632B32]"}>{selected.payment.status}</span>
            </p>
            {selected.payment.razorpayPaymentId && (
              <p className="mt-1 break-all text-[10px] text-[#6B6560]">RZP {selected.payment.razorpayPaymentId}</p>
            )}
          </Card>

          <Card title="Fulfilment">
            <label className="block">
              <Label>Order status</Label>
              <select value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)} className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]">
                <option value="">Keep “{selected.status}”</option>
                {statuses.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="mt-3 block">
              <Label>Tracking note / AWB</Label>
              <input value={tracking} onChange={(e) => setTracking(e.target.value)} placeholder={selected.trackingNote || "Courier + AWB"} className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]" />
            </label>
            <label className="mt-3 block">
              <Label>Payment status</Label>
              <select value={payment} onChange={(e) => setPayment(e.target.value)} className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]">
                <option value="">Keep “{selected.payment.status}”</option>
                <option value="paid">paid</option>
                <option value="cod_due">cod_due</option>
                <option value="refunded">refunded</option>
                <option value="failed">failed</option>
                <option value="unpaid">unpaid</option>
              </select>
            </label>
            <button onClick={() => update()} disabled={busy} className="mt-4 w-full bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50">
              {busy ? "Updating…" : "Update order"}
            </button>
            {selected.status !== "cancelled" && (
              <button
                onClick={async () => {
                  if (!confirm("Cancel this order and return stock to the catalogue?")) return;
                  setStatus("cancelled");
                  await update({ status: "cancelled" });
                }}
                className="mt-2 w-full border border-[#632B32]/40 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[#632B32]"
              >
                Cancel order
              </button>
            )}
            {msg && <p className="mt-2 text-[11px] text-[#303B32]">{msg}</p>}
            <div className="mt-4 border-t border-[#292724]/10 pt-3">
              <p className="text-[9.5px] uppercase tracking-[0.14em] text-[#6B6560]">Timeline</p>
              <ul className="mt-2 space-y-1 text-[10.5px] text-[#6B6560]">
                {selected.timeline.map((t, i) => (
                  <li key={i}>{new Date(t.at).toLocaleString("en-IN")} — {t.label}</li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-[26px] leading-none">Orders</h1>
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[12px]">
            <thead className="text-left text-[9px] uppercase tracking-[0.14em] text-[#6B6560]">
              <tr>
                <th className="pb-2">Order</th>
                <th className="pb-2">Customer</th>
                <th className="pb-2">Total</th>
                <th className="pb-2">Payment</th>
                <th className="pb-2">Status</th>
                <th className="pb-2 text-right">Open</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-[#292724]/10">
                  <td className="py-2.5">
                    {o.number}
                    <p className="text-[10px] text-[#6B6560]">{formatDate(o.createdAt)}</p>
                  </td>
                  <td className="py-2.5">
                    {o.customer.name}
                    <p className="text-[10px] text-[#6B6560]">{o.address.pincode}</p>
                  </td>
                  <td className="py-2.5">{inr(o.total)}</td>
                  <td className="py-2.5 capitalize">
                    {o.payment.method} · <span className={o.payment.status === "paid" ? "text-[#303B32]" : "text-[#632B32]"}>{o.payment.status}</span>
                  </td>
                  <td className="py-2.5 capitalize">{o.status}</td>
                  <td className="py-2.5 text-right">
                    <button onClick={() => setSelected(o)} className="text-[10px] uppercase tracking-[0.12em] underline underline-offset-2">Manage</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
