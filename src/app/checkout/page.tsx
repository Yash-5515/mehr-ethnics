import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { CheckoutFlow } from "@/components/commerce/CheckoutFlow";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Secure checkout at Mehr Ethnics.",
  robots: { index: false, follow: false },
};

export default async function CheckoutPage() {
  const [db, user] = await Promise.all([readDB(), getSessionUser()]);
  return (
    <div className="mx-auto max-w-site px-5 pb-20 pt-10 md:px-8 md:pt-14">
      <p className="eyebrow text-gold">Secure checkout</p>
      <h1 className="mt-2 font-serif text-[38px] leading-none md:text-[52px]">Checkout</h1>
      <CheckoutFlow
        user={user ? { name: user.name, email: user.email, phone: user.phone || "" } : null}
        codNote={db.delivery.cutoffNote}
        razorpayConfigured={Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET)}
      />
    </div>
  );
}
