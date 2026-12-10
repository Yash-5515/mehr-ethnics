import type { Order } from "./types";
import { inr } from "./format";

const apiKey = process.env.RESEND_API_KEY;
const from = process.env.EMAIL_FROM || "Mehr Ethnics <care@mehrethnics.in>";

export const emailConfigured = Boolean(apiKey);

/**
 * Sends a transactional email through Resend when RESEND_API_KEY is set.
 * Without a key the message is only logged — nothing is claimed to be delivered.
 */
export async function sendEmail(input: {
  to: string;
  subject: string;
  html: string;
}): Promise<{ sent: boolean; reason?: string }> {
  if (!apiKey) {
    console.info(`[email:not-configured] ${input.subject} -> ${input.to}`);
    return { sent: false, reason: "RESEND_API_KEY is not set" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to: [input.to], subject: input.subject, html: input.html }),
    });
    if (!res.ok) {
      console.error("email send failed", res.status, await res.text());
      return { sent: false, reason: `Resend responded ${res.status}` };
    }
    return { sent: true };
  } catch (err) {
    console.error("email error", err);
    return { sent: false, reason: "Network error" };
  }
}

export function orderEmailHtml(order: Order) {
  const rows = order.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #e6dfd2">${i.name}<br/><span style="font-size:11px;color:#6B6560">${i.variantLabel} · Qty ${i.qty}</span></td><td align="right" style="padding:8px 0;border-bottom:1px solid #e6dfd2">${inr(i.price * i.qty)}</td></tr>`,
    )
    .join("");

  return `<div style="font-family:Georgia,serif;background:#F5F0E7;padding:32px;color:#292724">
    <p style="letter-spacing:0.3em;font-size:12px">MEHR ETHNICS</p>
    <h1 style="font-weight:300;font-size:28px;margin:8px 0 4px">Thank you for your order</h1>
    <p style="font-family:Arial,sans-serif;font-size:13px;color:#6B6560">Order ${order.number} · ${new Date(order.createdAt).toLocaleDateString("en-IN")}</p>
    <table style="width:100%;font-family:Arial,sans-serif;font-size:13px;margin-top:20px">${rows}
      <tr><td style="padding-top:12px">Total</td><td align="right" style="padding-top:12px">${inr(order.total)}</td></tr>
    </table>
    <p style="font-family:Arial,sans-serif;font-size:13px;line-height:1.7;margin-top:20px">
      Delivering to ${order.customer.name}, ${order.address.line1}, ${order.address.city} ${order.address.pincode}.<br/>
      Estimated delivery: ${order.delivery.estimate}.<br/>
      Payment: ${order.payment.method === "cod" ? "Cash on Delivery" : order.payment.status === "paid" ? "Paid online" : "Pending"}.
    </p>
    <p style="font-family:Arial,sans-serif;font-size:12px;color:#6B6560;margin-top:24px">
      Questions? Reply to this email or message us on WhatsApp.
    </p>
  </div>`;
}
