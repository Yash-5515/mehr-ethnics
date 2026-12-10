"use client";

import { useState } from "react";
import { Card, Area, Label, Row, Text, UploadField, useAdminSave } from "./ui";
import { formatDate } from "@/lib/format";
import type { Article, ContactMessage, Review, SiteContent } from "@/lib/types";

type Tab = "brand" | "articles" | "reviews" | "messages" | "faqs";

export function ContentManager({
  content,
  articles,
  reviews,
  messages,
  productNames,
}: {
  content: SiteContent;
  articles: Article[];
  reviews: Review[];
  messages: ContactMessage[];
  productNames: Record<string, string>;
}) {
  const { save, saving, msg, err } = useAdminSave();
  const [tab, setTab] = useState<Tab>("brand");
  const [brand, setBrand] = useState(content);
  const [article, setArticle] = useState<Article | null>(null);
  const [faqs, setFaqs] = useState(content.faqs);
  const [policies, setPolicies] = useState(content.policies);

  const tabs: { key: Tab; label: string }[] = [
    { key: "brand", label: "Brand & contact" },
    { key: "articles", label: `Heritage articles (${articles.length})` },
    { key: "reviews", label: `Reviews (${reviews.length})` },
    { key: "messages", label: `Messages (${messages.length})` },
    { key: "faqs", label: "FAQs & policies" },
  ];

  return (
    <div className="space-y-4">
      <h1 className="font-serif text-[26px] leading-none">Content & reviews</h1>
      <div className="flex flex-wrap gap-1 border-b border-[#292724]/10 pb-2">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-3 py-2 text-[10.5px] uppercase tracking-[0.12em] ${tab === t.key ? "bg-[#292724] text-[#F5F0E7]" : "text-[#6B6560] hover:bg-[#292724]/5"}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "brand" && (
        <Card title="Brand story & contact details">
          <Area label="About intro" value={brand.aboutIntro} onChange={(v) => setBrand({ ...brand, aboutIntro: v })} rows={2} />
          <Area label="About body (blank line between paragraphs)" value={brand.aboutBody} onChange={(v) => setBrand({ ...brand, aboutBody: v })} rows={6} className="mt-3" />
          <Area label="Brand story body (homepage)" value={brand.brandStoryBody} onChange={(v) => setBrand({ ...brand, brandStoryBody: v })} rows={5} className="mt-3" />
          <Area label="Verification note shown under the story" value={brand.brandStoryNote} onChange={(v) => setBrand({ ...brand, brandStoryNote: v })} rows={2} className="mt-3" />
          <Row className="mt-3">
            <Text label="WhatsApp number (with country code)" value={brand.whatsapp} onChange={(v) => setBrand({ ...brand, whatsapp: v })} />
            <Text label="Phone" value={brand.phone} onChange={(v) => setBrand({ ...brand, phone: v })} />
            <Text label="Email" value={brand.email} onChange={(v) => setBrand({ ...brand, email: v })} />
            <Text label="Instagram URL" value={brand.instagramUrl} onChange={(v) => setBrand({ ...brand, instagramUrl: v })} />
            <Text label="Instagram handle" value={brand.instagramHandle} onChange={(v) => setBrand({ ...brand, instagramHandle: v })} />
            <Text label="City" value={brand.city} onChange={(v) => setBrand({ ...brand, city: v })} />
            <Text label="Support hours" value={brand.supportHours} onChange={(v) => setBrand({ ...brand, supportHours: v })} />
          </Row>
          <button
            onClick={() => save("/api/admin/content", "PUT", brand)}
            disabled={saving}
            className="mt-4 bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save content"}
          </button>
          {msg && <span className="ml-3 text-[11px] text-[#303B32]">{msg}</span>}
          {err && <span className="ml-3 text-[11px] text-[#632B32]">{err}</span>}
        </Card>
      )}

      {tab === "articles" && (
        <div className="space-y-4">
          {article ? (
            <Card title={article.id ? "Edit article" : "New heritage article"}>
              <Row>
                <Text label="Title" value={article.title} onChange={(v) => setArticle({ ...article, title: v })} />
                <Text label="Slug" value={article.slug} onChange={(v) => setArticle({ ...article, slug: v })} />
                <Text label="Subtitle" value={article.subtitle} onChange={(v) => setArticle({ ...article, subtitle: v })} />
                <Text label="Category / region" value={article.category} onChange={(v) => setArticle({ ...article, category: v })} />
                <Text label="Reading time" value={article.readingTime} onChange={(v) => setArticle({ ...article, readingTime: v })} />
              </Row>
              <div className="mt-3">
                <UploadField label="Hero image" value={article.heroImage} onChange={(v) => setArticle({ ...article, heroImage: v })} />
              </div>
              <Area label="Excerpt" value={article.excerpt} onChange={(v) => setArticle({ ...article, excerpt: v })} rows={2} className="mt-3" />
              <Area label="Article body (blank line between paragraphs)" value={article.body} onChange={(v) => setArticle({ ...article, body: v })} rows={12} className="mt-3" />
              <div className="mt-3 flex items-center gap-4">
                <label className="flex items-center gap-2 text-[12px]">
                  <input type="checkbox" checked={article.published} onChange={(e) => setArticle({ ...article, published: e.target.checked })} className="accent-[#632B32]" /> Published
                </label>
                <button
                  onClick={async () => {
                    const result = article.id
                      ? await save("/api/admin/articles", "PUT", article)
                      : await save("/api/admin/articles", "POST", article);
                    if (result) setArticle(null);
                  }}
                  disabled={saving}
                  className="bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
                >
                  {saving ? "Saving…" : "Save article"}
                </button>
                <button onClick={() => setArticle(null)} className="text-[10px] uppercase tracking-[0.14em] underline underline-offset-4">Cancel</button>
                {err && <span className="text-[11px] text-[#632B32]">{err}</span>}
              </div>
            </Card>
          ) : (
            <Card
              title="Heritage articles"
              actions={
                <button
                  onClick={() =>
                    setArticle({
                      id: "",
                      slug: "",
                      title: "",
                      subtitle: "",
                      category: "Craft",
                      readingTime: "5 min read",
                      heroImage: "/images/heritage/handloom.webp",
                      excerpt: "",
                      body: "",
                      published: true,
                      updatedAt: new Date().toISOString(),
                    })
                  }
                  className="bg-[#632B32] px-3 py-2 text-[9.5px] uppercase tracking-[0.16em] text-[#F5F0E7]"
                >
                  New article
                </button>
              }
            >
              <ul className="divide-y divide-[#292724]/10">
                {articles.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 py-2.5 text-[12px]">
                    <div>
                      <p>{a.title}</p>
                      <p className="text-[10px] text-[#6B6560]">/{a.slug} · updated {formatDate(a.updatedAt)} {a.published ? "" : "· draft"}</p>
                    </div>
                    <div className="flex shrink-0 gap-3">
                      <button onClick={() => setArticle(a)} className="text-[10px] uppercase tracking-[0.12em] underline underline-offset-2">Edit</button>
                      <button
                        onClick={async () => {
                          if (!confirm("Delete this article?")) return;
                          await save(`/api/admin/articles?id=${a.id}`, "DELETE", null);
                        }}
                        className="text-[10px] uppercase tracking-[0.12em] text-[#632B32] underline underline-offset-2"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      )}

      {tab === "reviews" && (
        <Card title="Review moderation" subtitle="Only approved reviews appear on the website.">
          {reviews.length === 0 ? (
            <p className="text-[12px] text-[#6B6560]">No reviews submitted yet. Customer reviews appear here for approval before publication.</p>
          ) : (
            <ul className="divide-y divide-[#292724]/10">
              {reviews.map((r) => (
                <li key={r.id} className="py-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[12px]">
                    <p className="font-medium">
                      {r.rating}★ · {r.title}
                    </p>
                    <span className="text-[10px] text-[#6B6560]">{productNames[r.productId] || r.productId} · {formatDate(r.createdAt)}</span>
                  </div>
                  <p className="mt-1 text-[11.5px] text-[#6B6560]">{r.name} — {r.body}</p>
                  <div className="mt-2 flex gap-2">
                    <button
                      onClick={() => save("/api/admin/reviews", "PATCH", { id: r.id, approved: !r.approved })}
                      className={`px-2 py-1 text-[9px] uppercase tracking-[0.12em] ${r.approved ? "bg-[#303B32] text-white" : "border border-[#292724]/25"}`}
                    >
                      {r.approved ? "Published" : "Approve"}
                    </button>
                    <button
                      onClick={() => save("/api/admin/reviews", "PATCH", { id: r.id, verifiedPurchase: !r.verifiedPurchase })}
                      className={`px-2 py-1 text-[9px] uppercase tracking-[0.12em] ${r.verifiedPurchase ? "bg-[#A27B50] text-white" : "border border-[#292724]/25"}`}
                    >
                      {r.verifiedPurchase ? "Verified purchase" : "Mark verified"}
                    </button>
                    <button
                      onClick={async () => {
                        if (!confirm("Delete this review?")) return;
                        await save(`/api/admin/reviews?id=${r.id}`, "DELETE", null);
                      }}
                      className="px-2 py-1 text-[9px] uppercase tracking-[0.12em] text-[#632B32]"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "messages" && (
        <Card title="Customer messages">
          {messages.length === 0 ? (
            <p className="text-[12px] text-[#6B6560]">No messages yet.</p>
          ) : (
            <ul className="divide-y divide-[#292724]/10">
              {messages.map((m) => (
                <li key={m.id} className="py-3 text-[12px]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{m.subject} · {m.name}</p>
                    <span className="text-[10px] text-[#6B6560]">{new Date(m.at).toLocaleString("en-IN")}</span>
                  </div>
                  <p className="mt-1 whitespace-pre-line text-[11.5px] text-[#6B6560]">{m.message}</p>
                  <p className="mt-1 text-[10.5px]">
                    <a href={`mailto:${m.email}`} className="underline underline-offset-2">{m.email}</a>
                    {m.phone && <span> · {m.phone}</span>}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Card>
      )}

      {tab === "faqs" && (
        <div className="space-y-4">
          <Card title="FAQs" subtitle="Shown on the contact page and in structured data.">
            {faqs.map((f, i) => (
              <div key={i} className="mb-3 border-b border-[#292724]/10 pb-3">
                <Text label="Question" value={f.q} onChange={(v) => setFaqs(faqs.map((x, xi) => (xi === i ? { ...x, q: v } : x)))} />
                <Area label="Answer" value={f.a} onChange={(v) => setFaqs(faqs.map((x, xi) => (xi === i ? { ...x, a: v } : x)))} rows={2} className="mt-2" />
                <button onClick={() => setFaqs(faqs.filter((_, xi) => xi !== i))} className="mt-1 text-[9.5px] uppercase tracking-[0.12em] text-[#632B32]">Remove</button>
              </div>
            ))}
            <button onClick={() => setFaqs([...faqs, { q: "", a: "" }])} className="border border-[#292724]/25 px-3 py-2 text-[9.5px] uppercase tracking-[0.14em]">Add FAQ</button>
            <button
              onClick={() => save("/api/admin/content", "PUT", { faqs })}
              disabled={saving}
              className="ml-2 bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
            >
              Save FAQs
            </button>
          </Card>

          <Card title="Policies">
            <Area label="Shipping & delivery" value={policies.shipping} onChange={(v) => setPolicies({ ...policies, shipping: v })} rows={4} />
            <Area label="Returns & refunds" value={policies.returns} onChange={(v) => setPolicies({ ...policies, returns: v })} rows={4} className="mt-2" />
            <Area label="Privacy policy" value={policies.privacy} onChange={(v) => setPolicies({ ...policies, privacy: v })} rows={4} className="mt-2" />
            <Area label="Terms of service" value={policies.terms} onChange={(v) => setPolicies({ ...policies, terms: v })} rows={4} className="mt-2" />
            <button
              onClick={() => save("/api/admin/content", "PUT", { policies })}
              disabled={saving}
              className="mt-2 bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
            >
              Save policies
            </button>
          </Card>
        </div>
      )}
    </div>
  );
}
