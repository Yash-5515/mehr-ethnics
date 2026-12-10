import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";
import { getCategory, productsInCategory } from "@/lib/catalog";
import { CollectionHeader } from "@/components/collection/CollectionHeader";
import { CollectionView } from "@/components/collection/CollectionView";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function generateStaticParams() {
  const db = await readDB();
  return db.categories
    .filter((c) => c.parentSlug)
    .map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const db = await readDB();
  const category = getCategory(db, slug);
  if (!category) return {};
  return {
    title: category.seoTitle,
    description: category.seoDescription,
    alternates: { canonical: `/${category.slug}` },
    openGraph: {
      title: category.seoTitle,
      description: category.seoDescription,
      images: [category.bannerImage],
    },
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const db = await readDB();
  const category = getCategory(db, slug);
  if (!category || !category.parentSlug) notFound();

  const parent = db.categories.find((c) => c.slug === category.parentSlug);
  const products = productsInCategory(db, category.slug);
  const breadcrumb = [
    { name: "Home", href: "/" },
    ...(parent ? [{ name: parent.name, href: `/${parent.slug}` }] : []),
  ];

  const structured = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: category.name,
    description: category.seoDescription,
    url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/${category.slug}`,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: products.length,
      itemListElement: products.slice(0, 20).map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        name: p.name,
        url: `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/products/${p.slug}`,
      })),
    },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }} />
      <CollectionHeader category={category} breadcrumb={breadcrumb} count={products.length} />
      <CollectionView products={products} />
    </>
  );
}
