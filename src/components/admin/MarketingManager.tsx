"use client";

import { useState } from "react";
import { Card, Area, Label, Row, Text, useAdminSave } from "./ui";
import { inr } from "@/lib/format";
import type { Coupon, Product, SiteContent } from "@/lib/types";

export function MarketingManager({
  coupons,
  products,
  content,
}: {
  coupons: Coupon[];
  products: Product[];
  content: SiteContent;
}) {
  const { save, saving, msg, err } = useAdminSave();
  const [draft, setDraft] = useState({
    code: "",
    type: "percent" as "percent" | "fixed",
    value: 10,
    minSubtotal: 2500,
    usageLimit: 100,
    description: "",
    expiresAt: "",
  });
  const [hero, setHero] = useState({
    announcement: content.announcement,
    heroEyebrow: content.heroEyebrow,
    heroTagline: content.heroTagline,
    heroSubtitle: content.heroSubtitle,
    statementTitle: content.statementTitle,
    statementBody: content.statementBody,
  });

  return (
    <div className="space-y-5">
      <h1 className="font-serif text-[26px] leading-none">Marketing</h1>

      <Card title="Homepage hero & announcement" subtitle="Edits the text customers see first.">
        <Area label="Announcement bar" value={hero.announcement} onChange={(v) => setHero({ ...hero, announcement: v })} rows={2} />
        <Row className="mt-3">
          <Text label="Hero eyebrow" value={hero.heroEyebrow} onChange={(v) => setHero({ ...hero, heroEyebrow: v })} />
          <Text label="Hero tagline" value={hero.heroTagline} onChange={(v) => setHero({ ...hero, heroTagline: v })} />
        </Row>
        <Area label="Hero subtitle" value={hero.heroSubtitle} onChange={(v) => setHero({ ...hero, heroSubtitle: v })} rows={2} className="mt-3" />
        <Row className="mt-3">
          <Text label="Two-worlds headline" value={hero.statementTitle} onChange={(v) => setHero({ ...hero, statementTitle: v })} />
          <Area label="Two-worlds copy" value={hero.statementBody} onChange={(v) => setHero({ ...hero, statementBody: v })} rows={2} />
        </Row>
        <button
          onClick={() => save("/api/admin/content", "PUT", hero)}
          disabled={saving}
          className="mt-3 bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save homepage copy"}
        </button>
        {msg && <span className="ml-3 text-[11px] text-[#303B32]">{msg}</span>}
        {err && <span className="ml-3 text-[11px] text-[#632B32]">{err}</span>}
      </Card>

      <Card title="Coupons">
        <Row className="sm:grid-cols-4">
          <Text label="Code" value={draft.code} onChange={(v) => setDraft({ ...draft, code: v.toUpperCase() })} placeholder="MEHR10" />
          <label className="block">
            <Label>Type</Label>
            <select value={draft.type} onChange={(e) => setDraft({ ...draft, type: e.target.value as "percent" | "fixed" })} className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]">
              <option value="percent">Percent off</option>
              <option value="fixed">Fixed ₹ off</option>
            </select>
          </label>
          <Text label={draft.type === "percent" ? "Percent" : "Amount (₹)"} type="number" value={draft.value} onChange={(v) => setDraft({ ...draft, value: Number(v) })} />
          <Text label="Min subtotal (₹)" type="number" value={draft.minSubtotal} onChange={(v) => setDraft({ ...draft, minSubtotal: Number(v) })} />
          <Text label="Usage limit" type="number" value={draft.usageLimit} onChange={(v) => setDraft({ ...draft, usageLimit: Number(v) })} />
          <Text label="Expires on (optional)" type="date" value={draft.expiresAt} onChange={(v) => setDraft({ ...draft, expiresAt: v })} />
          <Text label="Description" value={draft.description} onChange={(v) => setDraft({ ...draft, description: v })} className="sm:col-span-2" />
        </Row>
        <button
          onClick={async () => {
            const res = await save("/api/admin/coupons", "POST", draft);
            if (res) setDraft({ ...draft, code: "", description: "" });
          }}
          disabled={saving || !draft.code}
          className="mt-3 bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
        >
          Add coupon
        </button>

        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[620px] text-[12px]">
            <thead className="text-left text-[9px] uppercase tracking-[0.14em] text-[#6B6560]">
              <tr>
                <th className="pb-2">Code</th>
                <th className="pb-2">Offer</th>
                <th className="pb-2">Min spend</th>
                <th className="pb-2">Used</th>
                <th className="pb-2">Active</th>
                <th className="pb-2 text-right">Remove</th>
              </tr>
            </thead>
            <tbody>
              {coupons.map((c) => (
                <tr key={c.code} className="border-t border-[#292724]/10">
                  <td className="py-2 font-medium">{c.code}</td>
                  <td className="py-2">{c.type === "percent" ? `${c.value}% off` : `${inr(c.value)} off`}</td>
                  <td className="py-2">{inr(c.minSubtotal)}</td>
                  <td className="py-2">{c.used} / {c.usageLimit}</td>
                  <td className="py-2">
                    <button
                      onClick={() => save("/api/admin/coupons", "PUT", { code: c.code, active: !c.active })}
                      className={`px-2 py-1 text-[9.5px] uppercase tracking-[0.12em] ${c.active ? "bg-[#303B32] text-[#F5F0E7]" : "border border-[#292724]/25"}`}
                    >
                      {c.active ? "Active" : "Paused"}
                    </button>
                  </td>
                  <td className="py-2 text-right">
                    <button
                      onClick={async () => {
                        if (!confirm(`Delete coupon ${c.code}?`)) return;
                        await save(`/api/admin/coupons?code=${c.code}`, "DELETE", null);
                      }}
                      className="text-[10px] uppercase tracking-[0.12em] text-[#632B32] underline underline-offset-2"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card title="Featured collections" subtitle="Mark products as bestsellers or new arrivals to control the homepage rails.">
        <div className="grid gap-2 sm:grid-cols-2">
          {products.map((p) => (
            <div key={p.id} className="flex items-center justify-between gap-3 border-b border-[#292724]/10 py-2 text-[12px]">
              <span className="truncate">{p.name}</span>
              <div className="flex shrink-0 gap-2">
                <button
                  onClick={() => save("/api/admin/products", "PUT", { id: p.id, bestseller: !p.bestseller })}
                  className={`px-2 py-1 text-[9px] uppercase tracking-[0.1em] ${p.bestseller ? "bg-[#A27B50] text-white" : "border border-[#292724]/20"}`}
                >
                  Bestseller
                </button>
                <button
                  onClick={() => save("/api/admin/products", "PUT", { id: p.id, newArrival: !p.newArrival })}
                  className={`px-2 py-1 text-[9px] uppercase tracking-[0.1em] ${p.newArrival ? "bg-[#303B32] text-white" : "border border-[#292724]/20"}`}
                >
                  New
                </button>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
