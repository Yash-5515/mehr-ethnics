import Image from "next/image";
import Link from "next/link";
import { Reveal } from "@/components/ui/Motion";
import { ArrowRightIcon } from "@/components/ui/Icons";
import type { CategoryNode } from "@/lib/catalog";

export function DivisionLanding({
  root,
  products,
  articles,
  divisionLabel,
  quote,
}: {
  root: CategoryNode;
  products: { id: string; slug: string; name: string; images: string[]; price: number; fabric: string }[];
  articles: { slug: string; title: string; excerpt: string; heroImage: string; category: string; readingTime: string }[];
  divisionLabel: string;
  quote: string;
}) {
  return (
    <>
      <section className="relative h-[72vh] min-h-[520px] w-full overflow-hidden bg-ink">
        <Image src={root.bannerImage} alt={root.name} fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-ink/25" />
        <div className="absolute inset-0 mx-auto flex max-w-site flex-col justify-end px-5 pb-10 text-ivory md:px-8 md:pb-14">
          <p className="eyebrow text-gold">{divisionLabel}</p>
          <h1 className="mt-3 max-w-3xl font-serif text-[42px] leading-[1.02] md:text-[74px]">{root.name}</h1>
          <p className="mt-4 max-w-xl text-[12.5px] leading-relaxed text-ivory/75 md:text-[13.5px]">{root.intro}</p>
        </div>
      </section>

      <section className="mx-auto max-w-site px-5 py-14 md:px-8 md:py-20">
        <div className="flex items-end justify-between">
          <p className="eyebrow text-gold">Collections</p>
          <p className="hidden text-[10px] uppercase tracking-[0.2em] text-muted md:block">Drag to explore →</p>
        </div>
        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {root.children.map((child, i) => (
            <Reveal key={child.slug} delay={i * 0.04}>
              <Link
                href={`/${child.slug}`}
                className="group relative block aspect-[3/4] overflow-hidden bg-sand/20"
                data-cursor="view"
              >
                <Image
                  src={child.cardImage}
                  alt={child.name}
                  fill
                  sizes="(max-width: 640px) 100vw, 25vw"
                  className="object-cover transition-transform duration-[1.5s] ease-luxe group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-ivory">
                  <p className="text-[9px] uppercase tracking-[0.2em] text-ivory/60">{child.tagline}</p>
                  <p className="mt-1 font-serif text-[23px] leading-tight">{child.name}</p>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="bg-cream py-14 md:py-20">
        <div className="mx-auto max-w-site px-5 md:px-8">
          <div className="grid gap-8 md:grid-cols-12">
            <div className="md:col-span-4">
              <p className="eyebrow text-gold">A note on the craft</p>
              <p className="mt-4 font-serif text-[28px] leading-[1.15] md:text-[34px]">{quote}</p>
              <Link
                href="/heritage-edit"
                className="mt-5 inline-flex items-center gap-2 border-b border-ink pb-1 text-[10px] uppercase tracking-[0.22em]"
              >
                The Heritage Edit <ArrowRightIcon size={13} />
              </Link>
            </div>
            <div className="grid gap-4 md:col-span-8 md:grid-cols-3">
              {articles.slice(0, 3).map((a) => (
                <Link key={a.slug} href={`/heritage-edit/${a.slug}`} className="group" data-cursor="view">
                  <div className="relative aspect-[4/5] overflow-hidden bg-sand/20">
                    <Image
                      src={a.heroImage}
                      alt={a.title}
                      fill
                      sizes="25vw"
                      className="object-cover transition-transform duration-1000 group-hover:scale-105"
                    />
                  </div>
                  <p className="mt-3 text-[9px] uppercase tracking-[0.18em] text-gold">{a.category}</p>
                  <p className="mt-1 font-serif text-[19px] leading-snug">{a.title}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-5 py-14 md:px-8 md:py-20">
        <div className="flex items-end justify-between">
          <h2 className="font-serif text-[32px] leading-tight md:text-[42px]">Selected pieces</h2>
          <Link href={`/${root.children[0]?.slug ?? ""}`} className="text-[10px] uppercase tracking-[0.2em] underline underline-offset-4">
            Shop all
          </Link>
        </div>
        <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">
          {products.slice(0, 8).map((p) => (
            <Link key={p.id} href={`/products/${p.slug}`} className="group" data-cursor="view">
              <div className="relative aspect-[4/5] overflow-hidden bg-sand/20">
                <Image
                  src={p.images[0]}
                  alt={p.name}
                  fill
                  sizes="(max-width: 640px) 50vw, 25vw"
                  className="object-cover transition-transform duration-[1.4s] ease-luxe group-hover:scale-[1.04]"
                />
              </div>
              <p className="mt-3 text-[9.5px] uppercase tracking-[0.18em] text-gold">{p.fabric}</p>
              <p className="mt-1 font-serif text-[18px] leading-tight group-hover:text-burgundy">{p.name}</p>
              <p className="mt-1 text-[12.5px]">₹{p.price.toLocaleString("en-IN")}</p>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
