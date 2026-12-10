import type { Metadata } from "next";
import { TrackForm } from "@/components/commerce/TrackForm";

export const metadata: Metadata = {
  title: "Track your order",
  description: "Track a Mehr Ethnics order with your order number and mobile number.",
};

export default function TrackOrderPage() {
  return (
    <div className="mx-auto max-w-lg px-5 py-16 md:py-24">
      <p className="eyebrow text-gold">Order tracking</p>
      <h1 className="mt-3 font-serif text-[38px] leading-none md:text-[46px]">Where is my order?</h1>
      <p className="mt-4 text-[13px] leading-relaxed text-muted">
        Enter the order number from your confirmation, and the mobile number you used at
        checkout. Local Jaipur orders usually arrive in 1–2 working days.
      </p>
      <TrackForm />
    </div>
  );
}
