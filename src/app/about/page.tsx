import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { readDB } from "@/lib/db";
import { Reveal, SplitWords } from "@/components/ui/Motion";
import { ArrowRightIcon, LeafIcon, ShieldIcon, TruckIcon } from "@/components/ui/Icons";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Mehr — Indian Textiles from Jaipur | Mehr Ethnics",
  description:
    "Mehr Ethnics is a Jaipur-based house for Indian ethnic fashion and home furnishings: handloom sarees and hand-block printed cotton. Rooted in tradition, made for modern living.",
  alternates: { canonical: "/about" },
};

export default async function AboutPage() {
  const db = await readDB();
  const content = db.content;
  return (
    <>
      <section className="relative h-[62vh] min-h-[420px] overflow-hidden bg-ink">
        <Image src="/images/heritage/block-print.webp" alt="Block printing in Rajasthan" fill priority sizes="100vw" className="object-cover" />
        <div className="absolute inset-0 bg-ink/55" />
        <div className="absolute inset-0 mx-auto flex max-w-site flex-col justify-end px-5 pb-10 text-ivory md:px-8 md:pb-14">
          <p className="eyebrow text-gold">About Mehr</p>
          <h1 className="mt-3 max-w-2xl font-serif text-[38px] leading-[1.03] md:text-[64px]">
            A house for Indian textiles, built in Jaipur.
          </h1>
        </div>
      </section>

      <section className="mx-auto max-w-site px-5 py-16 md:px-8 md:py-24">
        <div className="grid gap-10 md:grid-cols-12 md:gap-16">
          <div className="md:col-span-5">
            <Reveal><p className="eyebrow text-gold">The idea</p></Reveal>
            <SplitWords text={content.brandStoryTitle} className="mt-4 font-serif text-[32px] leading-[1.1] md:text-[44px]" />
          </div>
          <div className="md:col-span-6 md:col-start-7">
            <p className="font-serif text-[20px] leading-relaxed text-ink md:text-[23px]">{content.aboutIntro}</p>
            {content.aboutBody.split("\n\n").map((p, i) => (
              <Reveal key={i} delay={i * 0.05}>
                <p className="mt-4 text-[13.5px] leading-[1.95] text-ink/75">{p}</p>
              </Reveal>
            ))}
            <p className="mt-6 border-l border-gold/60 pl-4 text-[11.5px] leading-relaxed text-muted">{content.brandStoryNote}</p>
          </div>
        </div>
      </section>

      <section className="border-y border-line bg-cream py-16 md:py-24">
        <div className="mx-auto grid max-w-site gap-6 px-5 md:grid-cols-3 md:px-8">
          {[
            { icon: <LeafIcon size={22} />, title: "Cloth before label", text: "The weave and finish come first. If a piece does not hold up, it does not enter the collection." },
            { icon: <ShieldIcon size={22} />, title: "Plain description", text: "Fibre, dimensions, care and what is included are stated on every product page. No inflated claims." },
            { icon: <TruckIcon size={22} />, title: "Local first", text: "Jaipur delivery in 1–2 days with Cash on Delivery, and pan-India shipping through our courier partners." },
          ].map((v, i) => (
            <Reveal key={v.title} delay={i * 0.08}>
              <div className="h-full border border-line bg-ivory p-6">
                <span className="text-gold">{v.icon}</span>
                <h3 className="mt-4 font-serif text-[24px]">{v.title}</h3>
                <p className="mt-2 text-[12.5px] leading-relaxed text-muted">{v.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-site items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-8 md:py-24">
        <div className="relative aspect-[4/5] overflow-hidden bg-sand/20">
          <Image src="/images/editorial/art-of-living.webp" alt="Mehr Ethnics home textiles" fill sizes="(max-width: 768px) 100vw, 50vw" className="object-cover" />
        </div>
        <div>
          <p className="eyebrow text-gold">Two divisions</p>
          <h2 className="mt-4 font-serif text-[32px] leading-[1.1] md:text-[42px]">The wardrobe and the room.</h2>
          <p className="mt-4 text-[13px] leading-[1.9] text-ink/75">
            Our sarees come from weaving clusters in Rajasthan and Madhya Pradesh. Our home
            textiles are printed and stitched in small batches in and around Jaipur. Both
            divisions share the same standard: good cloth, honest finishing, and a print or
            weave that will still look right in ten years.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/sarees" className="btn btn-primary">The Saree Edit <ArrowRightIcon size={13} /></Link>
            <Link href="/home-furnishings" className="btn btn-dark-outline">Home Furnishings</Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-site px-5 pb-20 md:px-8">
        <div className="border border-line bg-forest px-6 py-10 text-ivory md:px-12 md:py-14">
          <p className="eyebrow text-gold">Visit & contact</p>
          <h2 className="mt-3 max-w-xl font-serif text-[30px] leading-tight md:text-[40px]">
            We are based in Jaipur and answer personally.
          </h2>
          <p className="mt-3 max-w-xl text-[12.5px] leading-relaxed text-ivory/65">
            Shop support: {content.supportHours}. For a shade check, a fabric question or a
            gift, send us a message — we will send daylight photographs of the actual piece.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/contact" className="btn bg-ivory text-ink hover:bg-gold hover:text-ivory">Contact us</Link>
            <a href={`https://wa.me/${content.whatsapp}`} target="_blank" rel="noopener noreferrer" className="btn btn-outline">WhatsApp</a>
          </div>
        </div>
      </section>
    </>
  );
}
