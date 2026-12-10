"use client";

import { useState } from "react";
import Image from "next/image";
import { Card, Area, Label, Row, SaveBar, Text, UploadField, useAdminSave } from "./ui";
import { slugify } from "@/lib/format";
import type { Category } from "@/lib/types";

const blank = (): Category => ({
  id: "",
  slug: "",
  name: "",
  division: "sarees",
  parentSlug: "sarees",
  tagline: "",
  intro: "",
  bannerImage: "",
  cardImage: "",
  order: 99,
  seoTitle: "",
  seoDescription: "",
});

export function CategoryManager({ categories }: { categories: Category[] }) {
  const { save, saving, msg, err } = useAdminSave();
  const [draft, setDraft] = useState<Category | null>(null);
  const roots = categories.filter((c) => !c.parentSlug);

  const set = <K extends keyof Category>(key: K, value: Category[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  async function saveDraft() {
    if (!draft) return;
    const payload = {
      ...draft,
      slug: draft.slug || slugify(draft.name),
      bannerImage: draft.bannerImage || "/images/editorial/hero-veranda.webp",
      cardImage: draft.cardImage || draft.bannerImage || "/images/editorial/hero-veranda.webp",
    };
    const result = draft.id
      ? await save("/api/admin/categories", "PUT", payload)
      : await save("/api/admin/categories", "POST", payload);
    if (result) setDraft(null);
  }

  if (draft) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-[26px]">{draft.id ? "Edit collection" : "New collection"}</h1>
          <button onClick={() => setDraft(null)} className="text-[10px] uppercase tracking-[0.16em] underline underline-offset-4">Back</button>
        </div>
        <Card title="Collection">
          <Row>
            <Text label="Name" value={draft.name} onChange={(v) => set("name", v)} />
            <Text label="URL slug" value={draft.slug} onChange={(v) => set("slug", v)} placeholder={slugify(draft.name)} />
            <label className="block">
              <Label>Division</Label>
              <select
                value={draft.division}
                onChange={(e) => {
                  const division = e.target.value as "sarees" | "home";
                  set("division", division);
                  set("parentSlug", division === "sarees" ? "sarees" : "home-furnishings");
                }}
                className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]"
              >
                <option value="sarees">Sarees</option>
                <option value="home">Home Furnishings</option>
              </select>
            </label>
            <label className="block">
              <Label>Parent collection</Label>
              <select
                value={draft.parentSlug ?? ""}
                onChange={(e) => set("parentSlug", e.target.value || null)}
                className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]"
              >
                <option value="">Top level</option>
                {roots.map((r) => (
                  <option key={r.slug} value={r.slug}>{r.name}</option>
                ))}
              </select>
            </label>
            <Text label="Tagline" value={draft.tagline} onChange={(v) => set("tagline", v)} />
            <Text label="Display order" type="number" value={draft.order} onChange={(v) => set("order", Number(v))} />
          </Row>
          <Area label="Intro copy" value={draft.intro} onChange={(v) => set("intro", v)} rows={3} className="mt-3" />
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <UploadField label="Banner image" value={draft.bannerImage} onChange={(v) => set("bannerImage", v)} />
            <UploadField label="Card image" value={draft.cardImage} onChange={(v) => set("cardImage", v)} />
          </div>
          <Row className="mt-3">
            <Text label="SEO title" value={draft.seoTitle} onChange={(v) => set("seoTitle", v)} />
            <Text label="SEO description" value={draft.seoDescription} onChange={(v) => set("seoDescription", v)} />
          </Row>
        </Card>
        {err && <p className="text-[11.5px] text-[#632B32]">{err}</p>}
        <SaveBar onSave={saveDraft} saving={saving} msg={msg} />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-[26px] leading-none">Categories</h1>
          <p className="mt-1 text-[11px] text-[#6B6560]">Collections, subcollections and their banners.</p>
        </div>
        <button onClick={() => setDraft(blank())} className="bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7]">
          Add collection
        </button>
      </div>

      <Card>
        <ul className="divide-y divide-[#292724]/10">
          {[...categories]
            .sort((a, b) => a.division.localeCompare(b.division) || a.order - b.order)
            .map((c) => (
              <li key={c.id} className="flex items-center gap-3 py-2.5">
                <div className="relative h-12 w-12 shrink-0 overflow-hidden bg-[#E5DED0]">
                  {c.cardImage && <Image src={c.cardImage} alt="" fill sizes="48px" className="object-cover" />}
                </div>
                <div className="flex-1">
                  <p className={`text-[12.5px] ${c.parentSlug ? "" : "font-semibold"}`}>
                    {c.parentSlug ? "— " : ""}{c.name}
                  </p>
                  <p className="text-[10px] text-[#6B6560]">/{c.slug} · {c.division === "home" ? "Home" : "Sarees"} · order {c.order}</p>
                </div>
                <button onClick={() => setDraft(c)} className="text-[10px] uppercase tracking-[0.12em] underline underline-offset-2">Edit</button>
                <button
                  onClick={async () => {
                    if (!confirm(`Delete ${c.name}?`)) return;
                    await save(`/api/admin/categories?id=${c.id}`, "DELETE", null);
                  }}
                  className="text-[10px] uppercase tracking-[0.12em] text-[#632B32] underline underline-offset-2"
                >
                  Delete
                </button>
              </li>
            ))}
        </ul>
      </Card>
      {err && <p className="text-[11.5px] text-[#632B32]">{err}</p>}
    </div>
  );
}
