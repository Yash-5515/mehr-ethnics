import type { Metadata } from "next";
import { WishlistView } from "@/components/commerce/WishlistView";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Pieces you have saved at Mehr Ethnics.",
  robots: { index: false, follow: false },
};

export default function WishlistPage() {
  return (
    <div className="mx-auto max-w-site px-5 py-12 md:px-8 md:py-16">
      <p className="eyebrow text-gold">Saved pieces</p>
      <h1 className="mt-2 font-serif text-[38px] leading-none md:text-[52px]">Wishlist</h1>
      <WishlistView />
    </div>
  );
}
