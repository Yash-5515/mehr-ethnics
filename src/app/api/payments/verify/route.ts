import { NextResponse } from "next/server";
import {
  verifyPaymentSignature,
  fetchPayment,
  razorpayConfigured,
} from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";
import { readDB } from "@/lib/db";
import { sendEmail, orderEmailHtml } from "@/lib/email";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  if (!razorpayConfigured) {
    return NextResponse.json({ error: "Payments are not configured." }, { status: 503 });
  }
  const body = await request.json().catch(() => ({}));
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = body || {};

  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    return NextResponse.json({ error: "Missing payment details." }, { status: 400 });
  }

  const valid = verifyPaymentSignature({
    razorpayOrderId: razorpay_order_id,
    razorpayPaymentId: razorpay_payment_id,
    signature: razorpay_signature,
  });
  if (!valid) {
    return NextResponse.json({ error: "Payment signature could not be verified." }, { status: 400 });
  }

  const db = await readDB();
  const order = db.orders.find((o) => o.payment.razorpayOrderId === razorpay_order_id);
  if (!order) {
    return NextResponse.json({ error: "Order not found for this payment." }, { status: 404 });
  }

  // Confirm with the gateway that the payment really succeeded and for the right amount.
  const payment = await fetchPayment(razorpay_payment_id);
  const expected = Math.round(order.total * 100);
  if (
    payment.order_id !== razorpay_order_id ||
    payment.amount !== expected ||
    !["captured", "authorized"].includes(payment.status)
  ) {
    return NextResponse.json(
      { error: "This payment is not confirmed by the gateway yet." },
      { status: 400 },
    );
  }

  await markOrderPaid({
    razorpayOrderId: razorpay_order_id,
    paymentId: razorpay_payment_id,
  });

  const paid = await readDB();
  const updated = paid.orders.find((o) => o.number === order.number);
  if (updated) {
    void sendEmail({
      to: updated.customer.email,
      subject: `Payment received for ${updated.number} — Mehr Ethnics`,
      html: orderEmailHtml(updated),
    });
  }

  return NextResponse.json({ ok: true, number: order.number });
}
