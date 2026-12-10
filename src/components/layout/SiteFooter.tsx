import Link from "next/link";
import { Logo } from "@/components/brand/Logo";
import { InstagramIcon, WhatsAppIcon } from "@/components/ui/Icons";
import { NewsletterForm } from "@/components/layout/NewsletterForm";
import type { CategoryNode } from "@/lib/catalog";
import type { SiteContent } from "@/lib/types";

export function SiteFooter({
  trees,
  content,
}: {
  trees: CategoryNode[];
  content: SiteContent;
}) {
  const sarees = trees.find((t) => t.slug === "sarees");
  const home = trees.find((t) => t.slug === "home-furnishings");

  return (
    <footer className="mt-24 bg-forest text-ivory/80">
      <div className="mx-auto max-w-site px-5 py-16 md:px-8 md:py-20">
        <div className="grid gap-12 md:grid-cols-12">
          <div className="md:col-span-4">
            <Logo tone="light" asLink />
            <p className="mt-6 max-w-xs font-serif text-2xl leading-snug text-ivory/90">
              A Legacy of Indian Elegance.
            </p>
            <p className="mt-4 max-w-sm text-[12.5px] leading-relaxed text-ivory/60">
              Handloom sarees and hand-block printed home textiles, chosen in Jaipur and
              shipped across India.
            </p>
            <div className="mt-6 flex gap-4">
              <a
                href={content.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Mehr Ethnics on Instagram"
                className="border border-ivory/25 p-2.5 transition-colors hover:border-gold hover:text-gold"
              >
                <InstagramIcon size={16} />
              </a>
              <a
                href={`https://wa.me/${content.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Order on WhatsApp"
                className="border border-ivory/25 p-2.5 transition-colors hover:border-gold hover:text-gold"
              >
                <WhatsAppIcon size={16} />
              </a>
            </div>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow text-gold">Sarees</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px]">
              {sarees?.children.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="transition-colors hover:text-ivory">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow text-gold">Home Furnishings</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px]">
              {home?.children.map((c) => (
                <li key={c.slug}>
                  <Link href={`/${c.slug}`} className="transition-colors hover:text-ivory">
                    {c.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow text-gold">The House</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px]">
              <li><Link href="/about" className="hover:text-ivory">About Mehr</Link></li>
              <li><Link href="/heritage-edit" className="hover:text-ivory">The Heritage Edit</Link></li>
              <li><Link href="/contact" className="hover:text-ivory">Contact & FAQs</Link></li>
              <li><Link href="/account" className="hover:text-ivory">My Account</Link></li>
              <li><Link href="/track-order" className="hover:text-ivory">Track an Order</Link></li>
              <li><Link href="/wishlist" className="hover:text-ivory">Wishlist</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="eyebrow text-gold">Customer Care</p>
            <ul className="mt-4 space-y-2.5 text-[12.5px]">
              <li><Link href="/policies/shipping" className="hover:text-ivory">Shipping & Delivery</Link></li>
              <li><Link href="/policies/returns" className="hover:text-ivory">Returns & Refunds</Link></li>
              <li><Link href="/policies/privacy" className="hover:text-ivory">Privacy Policy</Link></li>
              <li><Link href="/policies/terms" className="hover:text-ivory">Terms of Service</Link></li>
              <li><a href={`tel:${content.phone.replace(/\s/g, "")}`} className="hover:text-ivory">{content.phone}</a></li>
              <li><a href={`mailto:${content.email}`} className="hover:text-ivory">{content.email}</a></li>
            </ul>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-ivory/15 pt-10 md:grid-cols-2 md:items-center">
          <div>
            <p className="font-serif text-xl text-ivory">Letters from the loom</p>
            <p className="mt-1 text-[12px] text-ivory/55">
              New arrivals, heritage notes and occasional previews. No noise.
            </p>
          </div>
          <NewsletterForm />
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-ivory/15 pt-6 text-[10.5px] uppercase tracking-[0.16em] text-ivory/45 md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Mehr Ethnics · {content.city}</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>UPI</span><span>Cards</span><span>Net Banking</span><span>Cash on Delivery</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
