import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { Reveal } from "@/components/ui/Motion";
import { ArrowRightIcon } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "The Heritage Edit — Indian Textile Traditions | Mehr Ethnics",
  description:
    "Notes on Kota Doria, Chanderi, Indian silk and Rajasthani block printing: origins, weaving methods and what makes each cloth distinct.",
  alternates: { canonical: "/heritage-edit" },
};

export default async function HeritageIndexPage() {
  const db = await readDB();
  const articles = db.articles.filter((a) => a.published);
  const [lead, ...rest] = articles;

  return (
    <>
      <section className="border-b border-line bg-cream">
        <div className="mx-auto max-w-site px-5 py-14 md:px-8 md:py-20">
          <p className="eyebrow text-gold">The Heritage Edit</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[42px] leading-[1.03] md:text-[74px]">
            Every thread has a story.
          </h1>
          <p className="mt-5 max-w-2xl text-[13px] leading-[1.85] text-ink/70">
            A working notebook on Indian textiles: where a weave comes from, how it is made,
            and why it behaves the way it does. We keep the history of a tradition separate
            from the specification of a single piece — the product page tells you exactly
            what that saree or bedsheet is made of.
          </p>
        </div>
      </section>

      {lead && (
        <section className="mx-auto max-w-site px-5 py-12 md:px-8 md:py-16">
          <Reveal>
            <Link href={`/heritage-edit/${lead.slug}`} className="group grid gap-6 md:grid-cols-12 md:items-center md:gap-10" data-cursor="view">
              <div className="relative aspect-[16/10] overflow-hidden bg-sand/20 md:col-span-7">
                <Image src={lead.heroImage} alt={lead.title} fill priority sizes="60vw" className="object-cover transition-transform duration-[1.6s] ease-luxe group-hover:scale-[1.04]" />
              </div>
              <div className="md:col-span-5">
                <p className="flex items-center gap-3 text-[9.5px] uppercase tracking-[0.2em] text-gold">
                  {lead.category} <span className="h-px w-8 bg-gold/50" /> {lead.readingTime}
                </p>
                <h2 className="mt-3 font-serif text-[30px] leading-[1.1] md:text-[42px]">{lead.title}</h2>
                <p className="mt-3 text-[13px] leading-relaxed text-muted">{lead.excerpt}</p>
                <span className="mt-5 inline-flex items-center gap-2 border-b border-ink pb-1 text-[10px] uppercase tracking-[0.22em]">
                  Read the story <ArrowRightIcon size={13} />
                </span>
              </div>
            </Link>
          </Reveal>
        </section>
      )}

      <section className="mx-auto max-w-site px-5 pb-20 md:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {rest.map((a, i) => (
            <Reveal key={a.slug} delay={i * 0.08}>
              <Link href={`/heritage-edit/${a.slug}`} className="group block" data-cursor="view">
                <div className="relative aspect-[4/5] overflow-hidden bg-sand/20">
                  <Image src={a.heroImage} alt={a.title} fill sizes="33vw" className="object-cover transition-transform duration-[1.5s] ease-luxe group-hover:scale-105" />
                </div>
                <p className="mt-4 flex items-center gap-3 text-[9.5px] uppercase tracking-[0.18em] text-gold">
                  {a.category} <span className="h-px w-6 bg-gold/50" /> <span className="text-muted">{a.readingTime}</span>
                </p>
                <h3 className="mt-2 font-serif text-[24px] leading-tight group-hover:text-burgundy">{a.title}</h3>
                <p className="mt-2 line-clamp-3 text-[12.5px] leading-relaxed text-muted">{a.excerpt}</p>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </>
  );
}
