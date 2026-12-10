import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { readDB } from "@/lib/db";

export const dynamic = "force-dynamic";

const titles: Record<string, string> = {
  shipping: "Shipping & Delivery",
  returns: "Returns & Refunds",
  privacy: "Privacy Policy",
  terms: "Terms of Service",
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ policy: string }>;
}): Promise<Metadata> {
  const { policy } = await params;
  return {
    title: titles[policy] || "Policies",
    description: `${titles[policy] || "Policy"} at Mehr Ethnics, Jaipur.`,
    alternates: { canonical: `/policies/${policy}` },
  };
}

export default async function PolicyPage({
  params,
}: {
  params: Promise<{ policy: string }>;
}) {
  const { policy } = await params;
  if (!titles[policy]) notFound();
  const db = await readDB();
  const body = db.content.policies[policy as keyof typeof db.content.policies];

  return (
    <div className="mx-auto max-w-3xl px-5 py-14 md:py-20">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-[9.5px] uppercase tracking-[0.16em] text-muted">
        <Link href="/" className="hover:text-ink">Home</Link>
        <span>/</span>
        <span className="text-ink/70">{titles[policy]}</span>
      </nav>
      <h1 className="mt-4 font-serif text-[38px] leading-none md:text-[50px]">{titles[policy]}</h1>
      <p className="mt-6 whitespace-pre-line text-[13.5px] leading-[1.95] text-ink/80">{body}</p>
      <p className="mt-8 border-t border-line pt-5 text-[11.5px] text-muted">
        Questions? Write to <a href={`mailto:${db.content.email}`} className="underline underline-offset-2">{db.content.email}</a> or message us on WhatsApp.
      </p>
      <div className="mt-6 flex flex-wrap gap-4 text-[10px] uppercase tracking-[0.18em]">
        {Object.entries(titles)
          .filter(([key]) => key !== policy)
          .map(([key, label]) => (
            <Link key={key} href={`/policies/${key}`} className="link-underline">{label}</Link>
          ))}
      </div>
    </div>
  );
}
