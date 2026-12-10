import Image from "next/image";
import Link from "next/link";
import type { Category } from "@/lib/types";

export function CollectionHeader({
  category,
  breadcrumb,
  count,
}: {
  category: Category;
  breadcrumb: { name: string; href: string }[];
  count: number;
}) {
  return (
    <section className="relative">
      <div className="relative h-[42vh] min-h-[300px] w-full overflow-hidden bg-ink md:h-[46vh]">
        <Image
          src={category.bannerImage}
          alt={category.name}
          fill
          priority
          sizes="100vw"
          className="object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/30 to-ink/20" />
        <div className="absolute inset-0 mx-auto flex max-w-site flex-col justify-end px-5 pb-8 text-ivory md:px-8 md:pb-10">
          <nav aria-label="Breadcrumb" className="mb-4 flex flex-wrap items-center gap-2 text-[9.5px] uppercase tracking-[0.16em] text-ivory/60">
            <Link href="/" className="hover:text-ivory">Home</Link>
            {breadcrumb.map((b) => (
              <span key={b.href} className="flex items-center gap-2">
                <span>/</span>
                <Link href={b.href} className="hover:text-ivory">{b.name}</Link>
              </span>
            ))}
            <span className="flex items-center gap-2">
              <span>/</span>
              <span className="text-ivory/90">{category.name}</span>
            </span>
          </nav>
          <p className="eyebrow text-gold">{category.tagline}</p>
          <h1 className="mt-2 font-serif text-[40px] leading-[1.02] md:text-[62px]">
            {category.name}
          </h1>
        </div>
      </div>
      <div className="mx-auto max-w-site px-5 py-8 md:px-8 md:py-10">
        <p className="max-w-3xl text-[13px] leading-[1.85] text-ink/75">{category.intro}</p>
        <p className="mt-4 text-[10px] uppercase tracking-[0.2em] text-muted">{count} pieces</p>
      </div>
    </section>
  );
}
