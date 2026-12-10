import type { Metadata } from "next";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { ContactForm } from "@/components/commerce/ContactForm";
import { WhatsAppIcon, InstagramIcon } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Mehr Ethnics — Jaipur",
  description:
    "Contact Mehr Ethnics in Jaipur for saree advice, home furnishing queries, order support and WhatsApp ordering.",
  alternates: { canonical: "/contact" },
};

export default async function ContactPage() {
  const db = await readDB();
  const c = db.content;
  const structured = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: c.faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <section className="mx-auto max-w-site px-5 py-12 md:px-8 md:py-16">
        <p className="eyebrow text-gold">Contact</p>
        <h1 className="mt-3 font-serif text-[40px] leading-none md:text-[60px]">We answer personally.</h1>
        <div className="mt-10 grid gap-10 md:grid-cols-12 md:gap-14">
          <div className="md:col-span-5">
            <div className="space-y-6 text-[13px]">
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">WhatsApp & calls</p>
                <a href={`tel:${c.phone.replace(/\s/g, "")}`} className="mt-1 block font-serif text-xl hover:text-burgundy">{c.phone}</a>
                <a
                  href={`https://wa.me/${c.whatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 inline-flex items-center gap-2 border border-forest px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-forest"
                >
                  <WhatsAppIcon size={14} /> Order on WhatsApp
                </a>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Email</p>
                <a href={`mailto:${c.email}`} className="mt-1 block font-serif text-xl hover:text-burgundy">{c.email}</a>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Base</p>
                <p className="mt-1 font-serif text-xl">{c.city}</p>
                <p className="mt-1 text-[11.5px] text-muted">
                  No walk-in store address has been published on this website. Delivery and
                  collection are arranged by message.
                </p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Hours</p>
                <p className="mt-1">{c.supportHours}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Instagram</p>
                <a href={c.instagramUrl} target="_blank" rel="noopener noreferrer" className="mt-1 flex items-center gap-2 hover:text-burgundy">
                  <InstagramIcon size={15} /> {c.instagramHandle}
                </a>
              </div>
              <div>
                <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Order support</p>
                <Link href="/track-order" className="mt-1 inline-block underline underline-offset-4 hover:text-burgundy">Track an order</Link>
              </div>
            </div>
          </div>
          <div className="md:col-span-7">
            <ContactForm />
          </div>
        </div>
      </section>

      <section className="border-t border-line bg-cream py-14 md:py-20">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <p className="eyebrow text-gold">Questions</p>
          <h2 className="mt-3 font-serif text-[32px] md:text-[40px]">Frequently asked</h2>
          <div className="mt-6 divide-y divide-line border-t border-line">
            {c.faqs.map((f) => (
              <details key={f.q} className="group py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[13px] font-medium">
                  {f.q}
                  <span className="text-lg text-muted transition-transform group-open:rotate-45">+</span>
                </summary>
                <p className="mt-3 text-[12.5px] leading-[1.85] text-muted">{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
