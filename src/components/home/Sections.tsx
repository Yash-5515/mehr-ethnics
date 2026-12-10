"use client";

import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { useRef } from "react";
import { Reveal, SplitWords, Line } from "@/components/ui/Motion";
import { DragRow } from "@/components/ui/DragRow";
import { ArrowRightIcon, LeafIcon, ShieldIcon, TruckIcon, StarIcon } from "@/components/ui/Icons";
import { ProductCard } from "@/components/product/ProductCard";
import type { Category, Product, Article, Review } from "@/lib/types";
import { formatDate } from "@/lib/format";

export function Marquee({ items }: { items: string[] }) {
  const row = [...items, ...items];
  return (
    <div className="marquee-wrap overflow-hidden border-y border-line bg-cream py-4">
      <div className="marquee-track items-center gap-10">
        {row.map((t, i) => (
          <span key={i} className="flex shrink-0 items-center gap-10 text-[10px] uppercase tracking-[0.3em] text-muted">
            {t}
            <span className="h-1 w-1 rounded-full bg-gold" />
          </span>
        ))}
      </div>
    </div>
  );
}

export function TwoWorlds() {
  const panels = [
    {
      href: "/sarees",
      eyebrow: "Division I",
      title: "The Art of Dressing",
      text: "Handloom Kota Doria, sheer Chanderi and metal-woven Banarasi silk — sarees chosen for drape, finish and the integrity of the cloth.",
      image: "/images/editorial/art-of-dressing.webp",
      cta: "Enter the saree edit",
      align: "left" as const,
    },
    {
      href: "/home-furnishings",
      eyebrow: "Division II",
      title: "The Art of Living",
      text: "Cotton bedsheets, cushion covers and curtains, block printed in small batches in Rajasthan. Made to be used, washed and lived with.",
      image: "/images/editorial/art-of-living.webp",
      cta: "Enter the home edit",
      align: "right" as const,
    },
  ];

  return (
    <section className="mx-auto max-w-site px-5 py-20 md:px-8 md:py-28">
      <div className="mb-10 flex flex-col gap-4 md:mb-14 md:flex-row md:items-end md:justify-between">
        <div>
          <Reveal>
            <p className="eyebrow text-gold">Two worlds, one heritage</p>
          </Reveal>
          <SplitWords
            text="Dress the self. Dress the home."
            className="mt-4 max-w-xl font-serif text-[32px] leading-[1.1] md:text-[46px]"
          />
        </div>
        <Reveal delay={0.15}>
          <p className="max-w-xs text-[12.5px] leading-relaxed text-muted">
            The same inheritance, carried into two parts of life — what you wear, and the
            rooms you come home to.
          </p>
        </Reveal>
      </div>

      <div className="grid gap-5 md:grid-cols-2 md:gap-6">
        {panels.map((p, i) => (
          <Reveal key={p.href} delay={i * 0.1}>
            <Link href={p.href} className="group relative block aspect-[4/5] overflow-hidden bg-ink md:aspect-[3/4]" data-cursor="explore">
              <Image
                src={p.image}
                alt={p.title}
                fill
                sizes="(max-width: 768px) 100vw, 50vw"
                className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-[1.05]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-ink/10" />
              <div className="absolute inset-0 flex flex-col justify-end p-6 text-ivory md:p-9">
                <p className="eyebrow text-ivory/60">{p.eyebrow}</p>
                <h3 className="mt-2 font-serif text-[34px] leading-none md:text-[44px]">{p.title}</h3>
                <p className="mt-3 max-w-sm text-[12px] leading-relaxed text-ivory/70">{p.text}</p>
                <span className="mt-5 inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.24em] text-ivory">
                  {p.cta}
                  <ArrowRightIcon size={14} className="transition-transform duration-500 group-hover:translate-x-1.5" />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

export function CollectionsCarousel({ categories }: { categories: Category[] }) {
  return (
    <section className="bg-cream py-20 md:py-28">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex items-end justify-between gap-6">
          <div>
            <Reveal><p className="eyebrow text-gold">Explore our collections</p></Reveal>
            <SplitWords text="Six traditions to begin with." className="mt-4 font-serif text-[32px] leading-[1.1] md:text-[44px]" />
          </div>
          <p className="hidden text-[10px] uppercase tracking-[0.2em] text-muted md:block">Drag to explore →</p>
        </div>
      </div>
      <div className="mt-10 px-5 md:px-8">
        <DragRow ariaLabel="Featured collections" className="gap-4 md:gap-5">
          {categories.map((c, i) => (
            <Link
              key={c.slug}
              href={`/${c.slug}`}
              className="group relative aspect-[3/4] w-[74vw] shrink-0 overflow-hidden bg-sand/30 sm:w-[42vw] md:w-[30vw] lg:w-[23vw]"
              data-cursor="view"
            >
              <Image
                src={c.cardImage}
                alt={c.name}
                fill
                sizes="(max-width: 640px) 74vw, 30vw"
                className="object-cover transition-transform duration-[1.5s] ease-luxe group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/75 via-transparent to-transparent" />
              <div className="absolute inset-x-0 bottom-0 flex items-end justify-between p-5 text-ivory">
                <div>
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivory/60">{c.tagline}</p>
                  <p className="mt-1 font-serif text-[26px] leading-none">{c.name}</p>
                </div>
                <span className="mb-1 flex h-8 w-8 items-center justify-center rounded-full border border-ivory/40 opacity-0 transition-opacity duration-500 group-hover:opacity-100">
                  <ArrowRightIcon size={13} />
                </span>
              </div>
              <span className="absolute left-4 top-4 text-[9px] uppercase tracking-[0.2em] text-ivory/60">
                0{i + 1}
              </span>
            </Link>
          ))}
        </DragRow>
      </div>
    </section>
  );
}

export function HeritageStrip({ articles }: { articles: Article[] }) {
  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="grid gap-8 md:grid-cols-12 md:items-end">
          <div className="md:col-span-7">
            <Reveal><p className="eyebrow text-gold">The Heritage Edit</p></Reveal>
            <SplitWords text="Every thread has a story." className="mt-4 font-serif text-[38px] leading-[1.05] md:text-[60px]" />
          </div>
          <div className="md:col-span-5 md:pb-2">
            <Reveal delay={0.1}>
              <p className="text-[12.5px] leading-relaxed text-muted">
                The khat check of Kota Doria. The half-light of a Chanderi ground. The carve
                of a teak printing block. Notes on the traditions behind the cloth — and
                where each one comes from.
              </p>
              <Link href="/heritage-edit" className="mt-4 inline-flex items-center gap-2 border-b border-ink pb-1 text-[10px] uppercase tracking-[0.22em]">
                Read the edit <ArrowRightIcon size={13} />
              </Link>
            </Reveal>
          </div>
        </div>
        <Line className="mt-10" />
      </div>

      <div className="mt-10 px-5 md:px-8">
        <DragRow ariaLabel="Heritage stories" className="gap-5">
          {articles.map((a) => (
            <Link
              key={a.slug}
              href={`/heritage-edit/${a.slug}`}
              className="group w-[80vw] shrink-0 sm:w-[46vw] lg:w-[32vw]"
              data-cursor="view"
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-sand/20">
                <Image
                  src={a.heroImage}
                  alt={a.title}
                  fill
                  sizes="(max-width: 640px) 80vw, 32vw"
                  className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-[1.05]"
                />
              </div>
              <div className="mt-4 flex items-center gap-3 text-[9.5px] uppercase tracking-[0.18em] text-gold">
                <span>{a.category}</span>
                <span className="h-px w-6 bg-gold/50" />
                <span className="text-muted">{a.readingTime}</span>
              </div>
              <h3 className="mt-2 font-serif text-[24px] leading-tight transition-colors group-hover:text-burgundy md:text-[27px]">
                {a.title}
              </h3>
              <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-muted">{a.excerpt}</p>
            </Link>
          ))}
        </DragRow>
      </div>
    </section>
  );
}

export function ProductRow({
  eyebrow,
  title,
  products,
  href,
  cta,
}: {
  eyebrow: string;
  title: string;
  products: Product[];
  href: string;
  cta: string;
}) {
  return (
    <section className="border-t border-line py-16 md:py-24">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <Reveal><p className="eyebrow text-gold">{eyebrow}</p></Reveal>
            <SplitWords text={title} className="mt-3 font-serif text-[32px] leading-[1.1] md:text-[44px]" />
          </div>
          <Link href={href} className="group inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em]">
            {cta}
            <ArrowRightIcon size={14} className="transition-transform duration-500 group-hover:translate-x-1.5" />
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-9 md:mt-10 md:grid-cols-4 md:gap-x-6">
          {products.slice(0, 4).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.06}>
              <ProductCard product={p} index={i} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

export function NewArrivals({ products }: { products: Product[] }) {
  return (
    <section className="bg-forest py-16 text-ivory md:py-24">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-gold">Just arrived</p>
            <h2 className="mt-3 font-serif text-[32px] leading-[1.1] md:text-[44px]">New this season.</h2>
          </div>
          <Link href="/new-arrivals" className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-ivory/80 hover:text-ivory">
            View all new arrivals <ArrowRightIcon size={14} />
          </Link>
        </div>
      </div>
      <div className="mt-9 px-5 md:px-8">
        <DragRow ariaLabel="New arrivals" className="gap-4 md:gap-6">
          {products.map((p) => (
            <div key={p.id} className="w-[62vw] shrink-0 bg-ivory p-3 sm:w-[34vw] md:w-[24vw] lg:w-[20vw]">
              <ProductCard product={p} />
            </div>
          ))}
        </DragRow>
      </div>
    </section>
  );
}

export function BrandStory({ title, body, image, note }: { title: string; body: string; image: string; note: string }) {
  const ref = useRef<HTMLDivElement>(null);
  return (
    <section className="py-20 md:py-32">
      <div className="mx-auto grid max-w-site gap-10 px-5 md:grid-cols-12 md:gap-14 md:px-8">
        <Reveal className="md:col-span-5">
          <div ref={ref} className="relative aspect-[4/5] overflow-hidden bg-sand/20">
            <Image src={image} alt="Mehr Ethnics craft" fill sizes="(max-width: 768px) 100vw, 40vw" className="object-cover" />
          </div>
        </Reveal>
        <div className="md:col-span-6 md:col-start-7 md:py-6">
          <Reveal><p className="eyebrow text-gold">The house of Mehr</p></Reveal>
          <SplitWords text={title} className="mt-4 font-serif text-[34px] leading-[1.1] md:text-[50px]" />
          {body.split("\n\n").map((para, i) => (
            <Reveal key={i} delay={0.08 + i * 0.05}>
              <p className="mt-4 text-[13px] leading-[1.85] text-ink/75">{para}</p>
            </Reveal>
          ))}
          <Reveal delay={0.2}>
            <p className="mt-5 border-l border-gold/50 pl-4 text-[11.5px] italic leading-relaxed text-muted">{note}</p>
            <Link href="/about" className="mt-7 inline-flex items-center gap-2 border-b border-ink pb-1 text-[10px] uppercase tracking-[0.22em]">
              Read about Mehr <ArrowRightIcon size={13} />
            </Link>
          </Reveal>
          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-line pt-6">
            {[
              { icon: <LeafIcon size={18} />, label: "Handloom & hand block" },
              { icon: <TruckIcon size={18} />, label: "Jaipur delivery in 1–2 days" },
              { icon: <ShieldIcon size={18} />, label: "Easy 7-day returns" },
            ].map((f) => (
              <div key={f.label} className="flex flex-col gap-2 text-[10.5px] leading-snug text-muted">
                <span className="text-gold">{f.icon}</span>
                {f.label}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ReviewsSection({ reviews }: { reviews: Review[] }) {
  return (
    <section className="border-y border-line bg-cream py-16 md:py-24">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow text-gold">Customer experiences</p>
            <h2 className="mt-3 font-serif text-[32px] leading-[1.1] md:text-[44px]">In their words.</h2>
          </div>
          {reviews.length > 0 && (
            <p className="text-[10px] uppercase tracking-[0.2em] text-muted">
              {reviews.length} published {reviews.length === 1 ? "review" : "reviews"} · verified purchases only
            </p>
          )}
        </div>

        {reviews.length === 0 ? (
          <div className="mt-10 grid gap-6 border border-line bg-ivory p-7 md:grid-cols-12 md:items-center md:p-10">
            <div className="md:col-span-8">
              <p className="font-serif text-[26px] leading-snug md:text-[32px]">
                We only publish reviews from customers who have actually received their order.
              </p>
              <p className="mt-3 max-w-xl text-[12.5px] leading-relaxed text-muted">
                No testimonials are written for this page. Once the first orders are
                delivered, their reviews will appear here — with the product they bought and
                the date they received it.
              </p>
            </div>
            <div className="md:col-span-4 md:justify-self-end">
              <div className="flex gap-1 text-gold">
                {[1, 2, 3, 4, 5].map((n) => (
                  <StarIcon key={n} size={16} />
                ))}
              </div>
              <p className="mt-3 text-[11.5px] leading-relaxed text-muted">
                Bought from us? Open your order in{" "}
                <Link href="/account/orders" className="underline underline-offset-2 hover:text-ink">your account</Link>{" "}
                and share your experience.
              </p>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {reviews.slice(0, 3).map((r, i) => (
                <Reveal key={r.id} delay={i * 0.08}>
                  <figure className="flex h-full flex-col border border-line bg-ivory p-6">
                    <div className="flex gap-1 text-gold">
                      {Array.from({ length: 5 }).map((_, n) => (
                        <StarIcon key={n} size={13} filled={n < r.rating} />
                      ))}
                    </div>
                    <blockquote className="mt-4 flex-1 font-serif text-[21px] leading-snug">“{r.title}”</blockquote>
                    <p className="mt-3 text-[12px] leading-relaxed text-muted">{r.body}</p>
                    <figcaption className="mt-5 text-[10px] uppercase tracking-[0.18em] text-muted">
                      {r.name} · {formatDate(r.createdAt)}
                      {r.verifiedPurchase && <span className="ml-2 text-gold">Verified</span>}
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}

export function InstagramStrip({ handle, url }: { handle: string; url: string }) {
  const tiles = [
    "/images/heritage/handloom.webp",
    "/images/products/heritage-rose-vine-card.webp",
    "/images/editorial/art-of-dressing.webp",
    "/images/heritage/block-print.webp",
    "/images/products/heritage-jaipur-elephant-card.webp",
    "/images/products/kota-doria-ivory.webp",
  ];
  return (
    <section className="py-16 md:py-20">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="flex items-end justify-between">
          <div>
            <p className="eyebrow text-gold">On Instagram</p>
            <a href={url} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block font-serif text-[26px] hover:text-burgundy md:text-[32px]">
              {handle}
            </a>
          </div>
          <a href={url} target="_blank" rel="noopener noreferrer" className="text-[10px] uppercase tracking-[0.22em] underline underline-offset-4">
            Follow
          </a>
        </div>
        <div className="mt-7 grid grid-cols-3 gap-2 md:grid-cols-6 md:gap-3">
          {tiles.map((src, i) => (
            <motion.a
              key={i}
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              whileHover={{ scale: 0.985 }}
              className="group relative aspect-square overflow-hidden bg-sand/20"
            >
              <Image src={src} alt="Mehr Ethnics on Instagram" fill sizes="20vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
              <span className="absolute inset-0 flex items-center justify-center bg-ink/30 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="border border-ivory/60 px-3 py-1.5 text-[8.5px] uppercase tracking-[0.22em] text-ivory">View</span>
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
