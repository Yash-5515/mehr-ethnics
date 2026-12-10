import type { Metadata } from "next";
import { CartView } from "@/components/commerce/CartView";

export const metadata: Metadata = {
  title: "Shopping Bag",
  description: "Review your Mehr Ethnics selection before checkout.",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-site px-5 pb-16 pt-10 md:px-8 md:pt-14">
      <p className="eyebrow text-gold">Your selection</p>
      <h1 className="mt-2 font-serif text-[38px] leading-none md:text-[52px]">Shopping Bag</h1>
      <CartView />
    </div>
  );
}
