import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { mutateDB } from "@/lib/db";
import type { Order, OrderStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const statuses: OrderStatus[] = ["pending", "confirmed", "packed", "shipped", "delivered", "cancelled"];

export async function PATCH(request: Request) {
  if (!(await requireAdmin())) return NextResponse.json({ error: "Not authorised." }, { status: 401 });
  const body = await request.json().catch(() => ({}));
  const { id, status, trackingNote, paymentStatus } = body || {};
  if (!id) return NextResponse.json({ error: "Order id is required." }, { status: 400 });

  const result = await mutateDB((db) => {
    const order = db.orders.find((o) => o.id === id);
    if (!order) return null;
    const at = new Date().toISOString();
    if (status && statuses.includes(status) && status !== order.status) {
      order.status = status;
      order.timeline.push({ at, label: `Status updated to ${status}` });
      if (status === "delivered" && order.payment.method === "cod" && order.payment.status === "cod_due") {
        order.payment.status = "paid";
      }
      if (status === "cancelled") {
        order.timeline.push({ at, label: "Order cancelled" });
        order.items.forEach((item) => {
          const product = db.products.find((p) => p.id === item.productId);
          if (product) product.stock += item.qty;
        });
      }
    }
    if (typeof trackingNote === "string") {
      order.trackingNote = trackingNote;
      if (trackingNote) order.timeline.push({ at, label: `Tracking: ${trackingNote}` });
    }
    if (paymentStatus && ["paid", "refunded", "failed", "unpaid", "cod_due"].includes(paymentStatus)) {
      order.payment.status = paymentStatus;
      order.timeline.push({ at, label: `Payment marked ${paymentStatus}` });
    }
    return order as Order;
  });

  if (!result) return NextResponse.json({ error: "Order not found." }, { status: 404 });
  return NextResponse.json({ ok: true, order: result });
}
