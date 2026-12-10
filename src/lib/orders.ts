import crypto from "crypto";
import { mutateDB, readDB } from "./db";
import { resolveVariant } from "./pricing";
import { checkPincode } from "./delivery";
import { orderNumber } from "./format";
import type { Order, OrderItem, Product } from "./types";

export type CreateOrderInput = {
  items: { productId: string; qty: number; variant: Record<string, string> }[];
  customer: { name: string; email: string; phone: string };
  address: Order["address"];
  couponCode?: string;
  paymentMethod: "razorpay" | "cod";
  userId?: string;
};

export type PricedItem = {
  product: Product;
  qty: number;
  variant: Record<string, string>;
  variantLabel: string;
  price: number;
  mrp?: number;
  stock: number;
};

export class OrderError extends Error {
  status: number;
  constructor(message: string, status = 400) {
    super(message);
    this.status = status;
  }
}

export function priceCart(
  products: Product[],
  items: CreateOrderInput["items"],
): { lines: PricedItem[]; subtotal: number } {
  if (!items.length) throw new OrderError("Your bag is empty.");
  const lines: PricedItem[] = items.map((line) => {
    const product = products.find((p) => p.id === line.productId);
    if (!product || !product.published) throw new OrderError("A product in your bag is no longer available.");
    const qty = Math.max(1, Math.min(Math.round(line.qty), 10));
    const resolved = resolveVariant(product, line.variant || {});
    if (resolved.stock < qty) {
      throw new OrderError(`${product.name} has only ${resolved.stock} piece(s) left.`);
    }
    return {
      product,
      qty,
      variant: resolved.options,
      variantLabel: resolved.label,
      price: resolved.price,
      mrp: resolved.mrp,
      stock: resolved.stock,
    };
  });
  const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0);
  return { lines, subtotal };
}

export async function quote(input: {
  items: CreateOrderInput["items"];
  pin: string;
  couponCode?: string;
}) {
  const db = await readDB();
  const { lines, subtotal } = priceCart(db.products, input.items);
  const check = checkPincode(input.pin, db.delivery, subtotal);
  if (!check.serviceable) throw new OrderError(check.message);

  let discount = 0;
  let coupon: string | undefined;
  if (input.couponCode) {
    const code = input.couponCode.trim().toUpperCase();
    const found = db.coupons.find((c) => c.code === code);
    if (!found) throw new OrderError("This coupon code is not valid.");
    if (!found.active) throw new OrderError("This coupon is no longer active.");
    if (found.used >= found.usageLimit) throw new OrderError("This coupon has reached its usage limit.");
    if (found.expiresAt && new Date(found.expiresAt) < new Date())
      throw new OrderError("This coupon has expired.");
    if (subtotal < found.minSubtotal)
      throw new OrderError(`This coupon needs a subtotal of at least ₹${found.minSubtotal.toLocaleString("en-IN")}.`);
    discount = found.type === "percent" ? Math.round((subtotal * found.value) / 100) : found.value;
    discount = Math.min(discount, subtotal);
    coupon = found.code;
  }

  const shipping = check.charge;

  return {
    lines,
    subtotal,
    discount,
    shipping,
    total: Math.max(0, subtotal - discount + shipping),
    coupon,
    delivery: check,
    codAvailable: check.codAvailable,
    codCharge: check.codAvailable ? db.delivery.codCharge : 0,
    freeAbove: db.delivery.localFreeAbove,
  };
}

export async function createOrder(input: CreateOrderInput) {
  if (!input.customer.name?.trim()) throw new OrderError("Please enter your name.");
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(input.customer.email || ""))
    throw new OrderError("Please enter a valid email address.");
  if (!/^[6-9]\d{9}$/.test((input.customer.phone || "").replace(/\D/g, "")))
    throw new OrderError("Please enter a valid 10-digit Indian mobile number.");
  if (!input.address.line1?.trim()) throw new OrderError("Please enter your address.");
  if (!input.address.city?.trim()) throw new OrderError("Please enter your city.");

  const db = await readDB();
  const quoteData = await quote({
    items: input.items,
    pin: input.address.pincode,
    couponCode: input.couponCode,
  });

  if (input.paymentMethod === "cod" && !quoteData.codAvailable)
    throw new OrderError("Cash on Delivery is not available for this PIN code. Please pay online.");

  if (input.paymentMethod === "razorpay" && quoteData.total <= 0)
    throw new OrderError("This order has no payable amount.");

  const codFee = input.paymentMethod === "cod" ? quoteData.codCharge : 0;
  const total = quoteData.total + codFee;

  const order: Order = {
    id: crypto.randomUUID(),
    number: orderNumber(),
    createdAt: new Date().toISOString(),
    items: quoteData.lines.map<OrderItem>((l) => ({
      productId: l.product.id,
      slug: l.product.slug,
      name: l.product.name,
      image: l.product.images[0],
      price: l.price,
      qty: l.qty,
      variantLabel: l.variantLabel,
      sku: l.product.sku,
    })),
    subtotal: quoteData.subtotal,
    discount: quoteData.discount,
    shipping: quoteData.shipping,
    codFee,
    total,
    couponCode: quoteData.coupon,
    customer: {
      name: input.customer.name.trim(),
      email: input.customer.email.trim().toLowerCase(),
      phone: input.customer.phone.replace(/\D/g, ""),
    },
    address: input.address,
    delivery: {
      zone: quoteData.delivery.zone,
      estimate: quoteData.delivery.estimate,
    },
    payment: {
      method: input.paymentMethod,
      status: input.paymentMethod === "cod" ? "cod_due" : "unpaid",
    },
    status: input.paymentMethod === "cod" ? "confirmed" : "pending",
    timeline: [
      {
        at: new Date().toISOString(),
        label:
          input.paymentMethod === "cod"
            ? "Order placed · Cash on Delivery"
            : "Order placed · awaiting payment",
      },
    ],
    userId: input.userId,
  };

  await mutateDB((db) => {
    db.orders.unshift(order);
    if (quoteData.coupon) {
      const c = db.coupons.find((x) => x.code === quoteData.coupon);
      if (c) c.used += 1;
    }
    // Reserve stock only once payment is confirmed for prepaid orders.
    if (input.paymentMethod === "cod") deductStock(db.products, quoteData.lines);
  });

  return order;
}

function deductStock(
  products: Product[],
  lines: PricedItem[],
) {
  lines.forEach((line) => {
    const product = products.find((p) => p.id === line.product.id);
    if (!product) return;
    product.stock = Math.max(0, product.stock - line.qty);
    product.variants.forEach((group) => {
      const chosen = group.options.find((o) => o.id === line.variant[group.name]);
      if (chosen) chosen.stock = Math.max(0, chosen.stock - line.qty);
    });
  });
}

export async function markOrderPaid(input: {
  orderId?: string;
  razorpayOrderId?: string;
  paymentId: string;
}) {
  return mutateDB((db) => {
    const order = db.orders.find(
      (o) =>
        (input.orderId && o.id === input.orderId) ||
        (input.razorpayOrderId && o.payment.razorpayOrderId === input.razorpayOrderId),
    );
    if (!order) return null;
    if (order.payment.status === "paid") return order;
    order.payment.status = "paid";
    order.payment.razorpayPaymentId = input.paymentId;
    order.status = "confirmed";
    order.timeline.push({ at: new Date().toISOString(), label: "Payment received" });
    if (input.razorpayOrderId) order.payment.razorpayOrderId = input.razorpayOrderId;
    const lines = order.items.map((i) => ({
      product: db.products.find((p) => p.id === i.productId)!,
      qty: i.qty,
      variant: {} as Record<string, string>,
      variantLabel: i.variantLabel,
      price: i.price,
      stock: 0,
    }));
    lines.forEach((line) => {
      if (!line.product) return;
      line.product.stock = Math.max(0, line.product.stock - line.qty);
    });
    return order;
  });
}

export async function attachRazorpayOrder(orderId: string, razorpayOrderId: string) {
  await mutateDB((db) => {
    const o = db.orders.find((x) => x.id === orderId);
    if (o) o.payment.razorpayOrderId = razorpayOrderId;
  });
}

export async function getOrderByNumber(number: string) {
  const db = await readDB();
  return db.orders.find((o) => o.number.toUpperCase() === number.trim().toUpperCase());
}
