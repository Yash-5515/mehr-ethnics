import { NextResponse } from "next/server";
import { quote, OrderError } from "@/lib/orders";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const result = await quote({
      items: Array.isArray(body.items) ? body.items : [],
      pin: String(body.pin || ""),
      couponCode: body.couponCode || undefined,
    });
    return NextResponse.json({
      subtotal: result.subtotal,
      discount: result.discount,
      shipping: result.shipping,
      total: result.total,
      coupon: result.coupon,
      codAvailable: result.codAvailable,
      codCharge: result.codCharge,
      delivery: result.delivery,
      lines: result.lines.map((l) => ({
        productId: l.product.id,
        name: l.product.name,
        price: l.price,
        qty: l.qty,
        variantLabel: l.variantLabel,
      })),
    });
  } catch (err) {
    if (err instanceof OrderError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Could not price this bag." }, { status: 500 });
  }
}
