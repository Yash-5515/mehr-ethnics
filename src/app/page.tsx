import type { Metadata } from "next";
import { readDB } from "@/lib/db";
import { Hero } from "@/components/home/Hero";
import {
  Marquee,
  TwoWorlds,
  CollectionsCarousel,
  HeritageStrip,
  ProductRow,
  NewArrivals,
  BrandStory,
  ReviewsSection,
  InstagramStrip,
} from "@/components/home/Sections";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mehr Ethnics — A Legacy of Indian Elegance | Sarees & Home Furnishings, Jaipur",
  description:
    "Discover handloom Kota Doria, Chanderi, silk and Banarasi sarees, plus hand-block printed bedsheets, cushion covers and curtains. Mehr Ethnics, Jaipur.",
  alternates: { canonical: "/" },
};

export default async function HomePage() {
  const db = await readDB();
  const products = db.products.filter((p) => p.published);
  const bestsellers = products.filter((p) => p.bestseller);
  const newArrivals = products.filter((p) => p.newArrival);
  const collectionSlugs = ["kota-doria", "chanderi", "silk", "bedsheets", "cushion-covers", "curtains"];
  const collections = collectionSlugs
    .map((s) => db.categories.find((c) => c.slug === s))
    .filter(Boolean);
  const reviews = db.reviews
    .filter((r) => r.approved)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const structured = {
    "@context": "https://schema.org",
    "@type": "Store",
    name: "Mehr Ethnics",
    description:
      "Premium Indian heritage sarees and home furnishings from Jaipur, Rajasthan.",
    url: process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000",
    image: "/images/editorial/hero-veranda.webp",
    priceRange: "₹690 – ₹12,500",
    areaServed: "Jaipur, Rajasthan, India",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Jaipur",
      addressRegion: "Rajasthan",
      addressCountry: "IN",
    },
    sameAs: [db.content.instagramUrl],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structured) }}
      />
      <Hero
        eyebrow={db.content.heroEyebrow}
        title={db.content.heroTitle}
        tagline={db.content.heroTagline}
        subtitle={db.content.heroSubtitle}
      />
      <Marquee
        items={[
          "Handloom Kota Doria",
          "Chanderi silk-cotton",
          "Banarasi brocade",
          "Hand block printed cotton",
          "Made in India",
          "Delivered from Jaipur",
        ]}
      />
      <TwoWorlds />
      <CollectionsCarousel categories={collections as NonNullable<(typeof collections)[number]>[]} />
      <HeritageStrip articles={db.articles.filter((a) => a.published)} />
      <ProductRow
        eyebrow="Loved across Jaipur"
        title="Bestsellers."
        products={bestsellers}
        href="/bestsellers"
        cta="All bestsellers"
      />
      <NewArrivals products={newArrivals} />
      <BrandStory
        title={db.content.brandStoryTitle}
        body={db.content.brandStoryBody}
        image="/images/heritage/handloom.webp"
        note={db.content.brandStoryNote}
      />
      <ReviewsSection reviews={reviews} />
      <InstagramStrip handle={db.content.instagramHandle} url={db.content.instagramUrl} />
    </>
  );
}
