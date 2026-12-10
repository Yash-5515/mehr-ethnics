import { NextResponse } from "next/server";
import { createOrder, OrderError } from "@/lib/orders";
import { getSessionUser } from "@/lib/auth";
import { attachRazorpayOrder } from "@/lib/orders";
import {
  createRazorpayOrder,
  razorpayConfigured,
  publicKeyId,
} from "@/lib/razorpay";
import { readDB } from "@/lib/db";
import { sendEmail, orderEmailHtml } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const paymentMethod = body.paymentMethod === "cod" ? "cod" : "razorpay";
    if (paymentMethod === "razorpay" && !razorpayConfigured) {
      return NextResponse.json(
        {
          error:
            "Online payment is not configured yet. Choose Cash on Delivery, or set the Razorpay keys in the environment.",
        },
        { status: 503 },
      );
    }

    const user = await getSessionUser();
    const order = await createOrder({
      items: Array.isArray(body.items) ? body.items : [],
      customer: body.customer || {},
      address: body.address || {},
      couponCode: body.couponCode || undefined,
      paymentMethod,
      userId: user?.id,
    });

    if (paymentMethod === "cod") {
      void sendEmail({
        to: order.customer.email,
        subject: `Order ${order.number} confirmed — Mehr Ethnics`,
        html: orderEmailHtml(order),
      });
      return NextResponse.json({ order: { number: order.number, total: order.total }, razorpay: null });
    }

    const rzpOrder = await createRazorpayOrder({
      amountInRupees: order.total,
      receipt: order.number,
      notes: { orderId: order.id, orderNumber: order.number },
    });
    await attachRazorpayOrder(order.id, rzpOrder.id);

    return NextResponse.json({
      order: { number: order.number, total: order.total },
      razorpay: {
        id: rzpOrder.id,
        amount: rzpOrder.amount,
        currency: "INR",
        key: publicKeyId,
        name: "Mehr Ethnics",
        description: `Order ${order.number}`,
        prefill: {
          name: order.customer.name,
          email: order.customer.email,
          contact: order.customer.phone,
        },
      },
    });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    console.error("order error", err);
    return NextResponse.json(
      { error: "We could not place this order. Please try again or order on WhatsApp." },
      { status: 500 },
    );
  }
}

export async function GET() {
  const user = await getSessionUser();
  if (!user) return NextResponse.json({ orders: [] }, { status: 401 });
  const db = await readDB();
  const orders = db.orders.filter((o) => o.userId === user.id || o.customer.email === user.email);
  return NextResponse.json({ orders });
}
