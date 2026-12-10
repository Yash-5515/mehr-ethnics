import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { Reveal } from "@/components/ui/Motion";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await readDB();
  const article = db.articles.find((a) => a.slug === slug);
  if (!article) return {};
  return {
    title: `${article.title} — The Heritage Edit`,
    description: article.excerpt,
    alternates: { canonical: `/heritage-edit/${article.slug}` },
    openGraph: { title: article.title, description: article.excerpt, images: [article.heroImage], type: "article" },
  };
}

export default async function ArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDB();
  const article = db.articles.find((a) => a.slug === slug && a.published);
  if (!article) notFound();
  const others = db.articles.filter((a) => a.published && a.slug !== article.slug).slice(0, 2);
  const relatedCategory = db.categories.find((c) =>
    article.slug.includes("kota") ? c.slug === "kota-doria" : article.slug.includes("chanderi") ? c.slug === "chanderi" : article.slug.includes("silk") ? c.slug === "silk" : c.slug === "bedsheets",
  );
  const relatedProducts = relatedCategory
    ? db.products.filter((p) => p.published && p.categoryId === relatedCategory.id).slice(0, 3)
    : [];

  const structured = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.excerpt,
    image: article.heroImage,
    dateModified: article.updatedAt,
    author: { "@type": "Organization", name: "Mehr Ethnics" },
    publisher: { "@type": "Organization", name: "Mehr Ethnics" },
  };

  return (
    <article>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <header className="mx-auto max-w-3xl px-5 pt-10 md:pt-16">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[9.5px] uppercase tracking-[0.16em] text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          <span>/</span>
          <Link href="/heritage-edit" className="hover:text-ink">The Heritage Edit</Link>
        </nav>
        <p className="mt-6 flex items-center gap-3 text-[9.5px] uppercase tracking-[0.2em] text-gold">
          {article.category} <span className="h-px w-8 bg-gold/50" /> <span className="text-muted">{article.readingTime}</span>
        </p>
        <h1 className="mt-4 font-serif text-[36px] leading-[1.06] md:text-[56px]">{article.title}</h1>
        <p className="mt-4 font-serif text-xl italic text-muted md:text-[24px]">{article.subtitle}</p>
        <p className="mt-5 text-[10px] uppercase tracking-[0.18em] text-muted">Updated {formatDate(article.updatedAt)}</p>
      </header>

      <div className="mx-auto mt-8 max-w-5xl px-5 md:mt-10 md:px-8">
        <div className="relative aspect-[16/9] overflow-hidden bg-sand/20">
          <Image src={article.heroImage} alt={article.title} fill priority sizes="90vw" className="object-cover" />
        </div>
      </div>

      <div className="mx-auto max-w-2xl px-5 py-12 md:py-16">
        <p className="border-l border-gold pl-5 font-serif text-[21px] leading-relaxed text-ink md:text-[24px]">
          {article.excerpt}
        </p>
        <div className="mt-8 space-y-5">
          {article.body.split("\n\n").map((para, i) => (
            <Reveal key={i} delay={0.02 * i}>
              <p className="text-[13.5px] leading-[1.95] text-ink/80">{para}</p>
            </Reveal>
          ))}
        </div>
        <div className="mt-10 border-t border-line pt-6">
          <p className="text-[11px] leading-relaxed text-muted">
            The Heritage Edit describes textile traditions in general. Fibre content,
            dimensions and finish of each product are listed on its product page.
          </p>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <section className="border-y border-line bg-cream py-12">
          <div className="mx-auto max-w-site px-5 md:px-8">
            <div className="flex items-end justify-between">
              <h2 className="font-serif text-[28px] md:text-[34px]">See the weave</h2>
              {relatedCategory && (
                <Link href={`/${relatedCategory.slug}`} className="text-[10px] uppercase tracking-[0.2em] underline underline-offset-4">
                  {relatedCategory.name}
                </Link>
              )}
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 md:gap-6">
              {relatedProducts.map((p) => (
                <Link key={p.id} href={`/products/${p.slug}`} className="group">
                  <div className="relative aspect-[4/5] overflow-hidden bg-sand/20">
                    <Image src={p.images[0]} alt={p.name} fill sizes="30vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
                  </div>
                  <p className="mt-2 font-serif text-[17px] group-hover:text-burgundy">{p.name}</p>
                  <p className="text-[11.5px] text-muted">{p.fabric}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="mx-auto max-w-site px-5 py-12 md:px-8">
        <h2 className="font-serif text-[28px] md:text-[34px]">Continue reading</h2>
        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {others.map((a) => (
            <Link key={a.slug} href={`/heritage-edit/${a.slug}`} className="group grid grid-cols-5 gap-4">
              <div className="relative col-span-2 aspect-square overflow-hidden bg-sand/20">
                <Image src={a.heroImage} alt={a.title} fill sizes="20vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />
              </div>
              <div className="col-span-3">
                <p className="text-[9px] uppercase tracking-[0.18em] text-gold">{a.category}</p>
                <p className="mt-1 font-serif text-[21px] leading-snug group-hover:text-burgundy">{a.title}</p>
                <p className="mt-1 line-clamp-2 text-[11.5px] text-muted">{a.excerpt}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </article>
  );
}
