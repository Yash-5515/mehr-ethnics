import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";
import { mutateDB } from "@/lib/db";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";

  if (!verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  let event: {
    event?: string;
    payload?: { payment?: { entity?: { id: string; order_id: string; status: string; error_description?: string } } };
  };
  try {
    event = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }

  const entity = event.payload?.payment?.entity;

  if (event.event === "payment.captured" && entity?.order_id) {
    await markOrderPaid({
      razorpayOrderId: entity.order_id,
      paymentId: entity.id,
    });
  }

  if (event.event === "payment.failed" && entity?.order_id) {
    await mutateDB((db) => {
      const order = db.orders.find((o) => o.payment.razorpayOrderId === entity.order_id);
      if (order && order.payment.status !== "paid") {
        order.payment.status = "failed";
        order.status = "pending";
        order.timeline.push({
          at: new Date().toISOString(),
          label: `Payment failed${entity.error_description ? `: ${entity.error_description}` : ""}`,
        });
      }
    });
  }

  return NextResponse.json({ received: true });
}
