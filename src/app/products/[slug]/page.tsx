import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { getProduct, productsInCategory } from "@/lib/catalog";
import { ProductGallery } from "@/components/product/ProductGallery";
import { BuyBox } from "@/components/product/BuyBox";
import { ProductReviews } from "@/components/product/Reviews";
import { ProductCard } from "@/components/product/ProductCard";
import { inr, pct } from "@/lib/format";

export const dynamic = "force-dynamic";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await readDB();
  const product = getProduct(db, slug);
  if (!product) return {};
  return {
    title: `${product.name} — ${inr(product.price)}`,
    description: product.description.slice(0, 155),
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      title: product.name,
      description: product.description.slice(0, 155),
      images: [product.images[0]],
      type: "website",
    },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDB();
  const product = getProduct(db, slug);
  if (!product || !product.published) notFound();

  const category = db.categories.find((c) => c.id === product.categoryId);
  const parent = db.categories.find((c) => c.slug === category?.parentSlug);
  const reviews = db.reviews
    .filter((r) => r.productId === product.id && r.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const related = productsInCategory(db, category?.slug || "")
    .filter((p) => p.id !== product.id)
    .slice(0, 4);
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length
      : undefined;

  const structured = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    sku: product.sku,
    brand: { "@type": "Brand", name: "Mehr Ethnics" },
    material: product.material,
    colour: product.colour,
    image: product.images.map((i) => `${siteUrl}${i}`),
    url: `${siteUrl}/products/${product.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "INR",
      price: product.price,
      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "Mehr Ethnics" },
    },
    ...(avgRating
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: avgRating.toFixed(1),
            reviewCount: reviews.length,
          },
        }
      : {}),
  };

  const breadcrumbStructured = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
      ...(parent
        ? [{ "@type": "ListItem", position: 2, name: parent.name, item: `${siteUrl}/${parent.slug}` }]
        : []),
      ...(category
        ? [
            {
              "@type": "ListItem",
              position: parent ? 3 : 2,
              name: category.name,
              item: `${siteUrl}/${category.slug}`,
            },
          ]
        : []),
      { "@type": "ListItem", position: parent && category ? 4 : 2, name: product.name },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbStructured) }} />

      <div className="mx-auto max-w-site px-5 pt-6 md:px-8 md:pt-8">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-[9.5px] uppercase tracking-[0.16em] text-muted">
          <Link href="/" className="hover:text-ink">Home</Link>
          {parent && (
            <>
              <span>/</span>
              <Link href={`/${parent.slug}`} className="hover:text-ink">{parent.name}</Link>
            </>
          )}
          {category && (
            <>
              <span>/</span>
              <Link href={`/${category.slug}`} className="hover:text-ink">{category.name}</Link>
            </>
          )}
          <span>/</span>
          <span className="text-ink/70 normal-case tracking-normal">{product.name}</span>
        </nav>
      </div>

      <section className="mx-auto max-w-site px-5 pb-12 pt-6 md:px-8 md:pt-8">
        <div className="grid gap-8 md:grid-cols-2 md:gap-14">
          <ProductGallery
            images={product.images}
            name={product.name}
            badge={product.mrp && pct(product.mrp, product.price) > 0 ? `${pct(product.mrp, product.price)}% off` : undefined}
          />
          <div className="pb-20 md:pb-0">
            <BuyBox product={product} />
          </div>
        </div>

        {product.placeholderImages && (
          <p className="mt-10 border border-line bg-cream/60 px-4 py-3 text-[10.5px] leading-relaxed text-muted">
            Note: the photographs on this page are atmospheric previews. Actual product
            photography for this piece is being prepared and will replace them.
          </p>
        )}
      </section>

      <ProductReviews productId={product.id} reviews={reviews} />

      {related.length > 0 && (
        <section className="mx-auto max-w-site px-5 py-14 md:px-8">
          <div className="flex items-end justify-between">
            <h2 className="font-serif text-[28px] md:text-[38px]">You may also like</h2>
            {category && (
              <Link href={`/${category.slug}`} className="text-[10px] uppercase tracking-[0.2em] underline underline-offset-4">
                {category.name}
              </Link>
            )}
          </div>
          <div className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-4 md:gap-6">
            {related.map((p, i) => (
              <ProductCard key={p.id} product={p} index={i} />
            ))}
          </div>
        </section>
      )}
    </>
  );
}
