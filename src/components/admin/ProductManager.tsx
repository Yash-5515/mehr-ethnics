"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, Area, Label, Row, SaveBar, Text, Toggle, UploadField, useAdminSave } from "./ui";
import { inr, slugify } from "@/lib/format";
import type { Category, Product, VariantGroup } from "@/lib/types";

const blank = (division: "sarees" | "home", categoryId: string): Product => ({
  id: "",
  slug: "",
  name: "",
  sku: "",
  division,
  categoryId,
  collectionSlugs: [],
  price: 0,
  mrp: undefined,
  fabric: "",
  pattern: "",
  colour: "",
  occasion: "",
  material: "",
  description: "",
  care: "",
  dimensions: "",
  images: [],
  variants: [],
  stock: 0,
  bestseller: false,
  newArrival: true,
  published: true,
  placeholderImages: false,
  createdAt: new Date().toISOString(),
});

export function ProductManager({
  products,
  categories,
}: {
  products: Product[];
  categories: Category[];
}) {
  const router = useRouter();
  const { save, saving, msg, err } = useAdminSave();
  const leafCategories = categories.filter((c) => c.parentSlug);
  const [draft, setDraft] = useState<Product | null>(null);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<string>("all");

  const filtered = useMemo(
    () =>
      products.filter((p) => {
        if (query && !`${p.name} ${p.sku} ${p.fabric}`.toLowerCase().includes(query.toLowerCase())) return false;
        if (filter === "published" && !p.published) return false;
        if (filter === "draft" && p.published) return false;
        if (filter === "low" && !(p.stock > 0 && p.stock <= 5)) return false;
        if (filter === "out" && p.stock > 0) return false;
        return true;
      }),
    [products, query, filter],
  );

  const set = <K extends keyof Product>(key: K, value: Product[K]) =>
    setDraft((d) => (d ? { ...d, [key]: value } : d));

  const updateVariant = (gi: number, patch: Partial<VariantGroup>) => {
    if (!draft) return;
    const variants = draft.variants.map((g, i) => (i === gi ? { ...g, ...patch } : g));
    set("variants", variants);
  };

  async function saveDraft() {
    if (!draft) return;
    const payload = { ...draft, slug: draft.slug || slugify(draft.name) };
    const result = draft.id
      ? await save("/api/admin/products", "PUT", payload)
      : await save("/api/admin/products", "POST", payload);
    if (result) setDraft(null);
  }

  async function remove(id: string) {
    if (!confirm("Delete this product? This cannot be undone.")) return;
    await save(`/api/admin/products?id=${id}`, "DELETE", null);
  }

  if (draft) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h1 className="font-serif text-[26px]">{draft.id ? "Edit product" : "New product"}</h1>
          <button onClick={() => setDraft(null)} className="text-[10px] uppercase tracking-[0.16em] underline underline-offset-4">
            Back to list
          </button>
        </div>

        <Card title="Basics">
          <Row>
            <Text label="Product name" value={draft.name} onChange={(v) => set("name", v)} />
            <Text label="URL slug" value={draft.slug} onChange={(v) => set("slug", v)} placeholder={slugify(draft.name)} />
            <Text label="SKU" value={draft.sku} onChange={(v) => set("sku", v)} />
            <label className="block">
              <Label>Category</Label>
              <select
                value={draft.categoryId}
                onChange={(e) => {
                  const cat = leafCategories.find((c) => c.id === e.target.value);
                  set("categoryId", e.target.value);
                  if (cat) set("division", cat.division);
                }}
                className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]"
              >
                <option value="">Choose a category</option>
                {leafCategories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.division === "home" ? "Home" : "Sarees"})</option>
                ))}
              </select>
            </label>
            <Text label="Collection slugs (comma separated)" value={draft.collectionSlugs.join(", ")} onChange={(v) => set("collectionSlugs", v.split(",").map((s) => s.trim()).filter(Boolean))} />
            <Text label="Fabric" value={draft.fabric} onChange={(v) => set("fabric", v)} />
            <Text label="Colour" value={draft.colour} onChange={(v) => set("colour", v)} />
            <Text label="Pattern" value={draft.pattern} onChange={(v) => set("pattern", v)} />
            <Text label="Occasion" value={draft.occasion || ""} onChange={(v) => set("occasion", v)} />
            <Text label="Material & composition" value={draft.material} onChange={(v) => set("material", v)} />
            <Text label="Dimensions" value={draft.dimensions} onChange={(v) => set("dimensions", v)} />
          </Row>
          <Row className="mt-3">
            <Text label="Selling price (₹)" type="number" value={draft.price} onChange={(v) => set("price", Number(v))} />
            <Text label="MRP (₹, optional)" type="number" value={draft.mrp ?? ""} onChange={(v) => set("mrp", v ? Number(v) : undefined)} />
            <Text label="Stock" type="number" value={draft.stock} onChange={(v) => set("stock", Number(v))} />
          </Row>
          <div className="mt-3 flex flex-wrap gap-5">
            <Toggle label="Published" checked={draft.published} onChange={(v) => set("published", v)} />
            <Toggle label="Bestseller" checked={draft.bestseller} onChange={(v) => set("bestseller", v)} />
            <Toggle label="New arrival" checked={draft.newArrival} onChange={(v) => set("newArrival", v)} />
            <Toggle label="Images are placeholders" checked={Boolean(draft.placeholderImages)} onChange={(v) => set("placeholderImages", v)} />
          </div>
        </Card>

        <Card title="Copy">
          <Area label="Description" value={draft.description} onChange={(v) => set("description", v)} rows={5} />
          <Area label="Care instructions" value={draft.care} onChange={(v) => set("care", v)} rows={2} className="mt-3" />
        </Card>

        <Card title="Images" subtitle="Upload photographs or paste paths. The first image is the card image.">
          <div className="space-y-2">
            {draft.images.map((img, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className="relative h-16 w-12 shrink-0 overflow-hidden bg-[#E5DED0]">
                  {img && <Image src={img} alt="" fill sizes="48px" className="object-cover" />}
                </div>
                <div className="flex-1">
                  <UploadField
                    label={`Image ${i + 1}`}
                    value={img}
                    onChange={(v) => set("images", draft.images.map((x, xi) => (xi === i ? v : x)))}
                  />
                </div>
                <button
                  onClick={() => set("images", draft.images.filter((_, xi) => xi !== i))}
                  className="mt-5 text-[10px] uppercase tracking-[0.12em] text-[#632B32]"
                >
                  Remove
                </button>
              </div>
            ))}
          </div>
          <button
            onClick={() => set("images", [...draft.images, ""])}
            className="mt-3 border border-[#292724]/25 px-3 py-2 text-[10px] uppercase tracking-[0.14em]"
          >
            Add image
          </button>
        </Card>

        <Card
          title="Variants"
          subtitle="Colour, size or length options. A price on an option replaces the base price."
          actions={
            <button
              onClick={() => set("variants", [...draft.variants, { name: draft.variants.length ? "Size" : "Colour", type: draft.variants.length ? "size" : "colour", options: [{ id: "default", label: "", swatch: "#C8B69B", stock: draft.stock, price: undefined }] }])}
              className="border border-[#292724]/25 px-3 py-1.5 text-[10px] uppercase tracking-[0.14em]"
            >
              Add group
            </button>
          }
        >
          {draft.variants.length === 0 && (
            <p className="text-[11.5px] text-[#6B6560]">No variants. The product will use its base price and stock.</p>
          )}
          <div className="space-y-4">
            {draft.variants.map((group, gi) => (
              <div key={gi} className="border border-[#292724]/10 p-3">
                <div className="grid gap-2 sm:grid-cols-3">
                  <Text label="Group name" value={group.name} onChange={(v) => updateVariant(gi, { name: v })} />
                  <label className="block">
                    <Label>Type</Label>
                    <select
                      value={group.type}
                      onChange={(e) => updateVariant(gi, { type: e.target.value as VariantGroup["type"] })}
                      className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px]"
                    >
                      <option value="colour">Colour</option>
                      <option value="size">Size</option>
                      <option value="length">Length</option>
                    </select>
                  </label>
                  <div className="flex items-end">
                    <button
                      onClick={() => set("variants", draft.variants.filter((_, i) => i !== gi))}
                      className="mb-0.5 text-[10px] uppercase tracking-[0.12em] text-[#632B32]"
                    >
                      Remove group
                    </button>
                  </div>
                </div>
                <div className="mt-3 space-y-2">
                  {group.options.map((opt, oi) => (
                    <div key={oi} className="grid items-end gap-2 sm:grid-cols-5">
                      <Text label="Label" value={opt.label} onChange={(v) => updateVariant(gi, { options: group.options.map((o, i) => (i === oi ? { ...o, label: v, id: o.id === "default" || !o.id ? slugify(v) : o.id } : o)) })} />
                      <label className="block">
                        <Label>Swatch</Label>
                        <input type="color" value={opt.swatch || "#C8B69B"} onChange={(e) => updateVariant(gi, { options: group.options.map((o, i) => (i === oi ? { ...o, swatch: e.target.value } : o)) })} className="h-9 w-full border border-[#292724]/20 bg-white" />
                      </label>
                      <Text label="Stock" type="number" value={opt.stock} onChange={(v) => updateVariant(gi, { options: group.options.map((o, i) => (i === oi ? { ...o, stock: Number(v) } : o)) })} />
                      <Text label="Price (₹, blank = base)" type="number" value={opt.price ?? ""} onChange={(v) => updateVariant(gi, { options: group.options.map((o, i) => (i === oi ? { ...o, price: v ? Number(v) : undefined } : o)) })} />
                      <button onClick={() => updateVariant(gi, { options: group.options.filter((_, i) => i !== oi) })} className="mb-2 text-[10px] uppercase tracking-[0.12em] text-[#632B32]">Remove</button>
                    </div>
                  ))}
                </div>
                <button
                  onClick={() => updateVariant(gi, { options: [...group.options, { id: `option-${Date.now().toString().slice(-4)}`, label: "", swatch: "#C8B69B", stock: 0 }] })}
                  className="mt-2 border border-[#292724]/20 px-2.5 py-1.5 text-[9.5px] uppercase tracking-[0.12em]"
                >
                  Add option
                </button>
              </div>
            ))}
          </div>
        </Card>

        {err && <p className="text-[11.5px] text-[#632B32]">{err}</p>}
        <SaveBar
          onSave={saveDraft}
          saving={saving}
          msg={msg}
          onDelete={
            draft.id
              ? async () => {
                  await remove(draft.id);
                  setDraft(null);
                  router.refresh();
                }
              : undefined
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-serif text-[26px] leading-none">Products</h1>
          <p className="mt-1 text-[11px] text-[#6B6560]">{products.length} products · {products.filter((p) => p.published).length} published</p>
        </div>
        <button onClick={() => setDraft(blank("sarees", leafCategories[0]?.id || ""))} className="bg-[#632B32] px-4 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7]">
          Add product
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, SKU, fabric"
          className="w-full max-w-xs border border-[#292724]/20 bg-white px-3 py-2 text-[12px] outline-none focus:border-[#632B32]"
        />
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="border border-[#292724]/20 bg-white px-2 py-2 text-[11px]">
          <option value="all">All products</option>
          <option value="published">Published</option>
          <option value="draft">Drafts</option>
          <option value="low">Low stock (≤5)</option>
          <option value="out">Out of stock</option>
        </select>
      </div>

      <Card>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-[12px]">
            <thead className="text-left text-[9px] uppercase tracking-[0.14em] text-[#6B6560]">
              <tr>
                <th className="pb-2">Product</th>
                <th className="pb-2">Category</th>
                <th className="pb-2">Price</th>
                <th className="pb-2">Stock</th>
                <th className="pb-2">Flags</th>
                <th className="pb-2 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((p) => {
                const cat = categories.find((c) => c.id === p.categoryId);
                return (
                  <tr key={p.id} className="border-t border-[#292724]/10 align-middle">
                    <td className="py-2.5">
                      <div className="flex items-center gap-2.5">
                        <div className="relative h-12 w-9 shrink-0 overflow-hidden bg-[#E5DED0]">
                          {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="36px" className="object-cover" />}
                        </div>
                        <div>
                          <p className="font-medium">{p.name}</p>
                          <p className="text-[10px] text-[#6B6560]">{p.sku} · {p.division === "home" ? "Home" : "Sarees"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-2.5 text-[#6B6560]">{cat?.name || "—"}</td>
                    <td className="py-2.5">{inr(p.price)}</td>
                    <td className={`py-2.5 ${p.stock === 0 ? "text-[#632B32]" : p.stock <= 5 ? "text-[#A27B50]" : ""}`}>{p.stock}</td>
                    <td className="py-2.5 text-[10px] uppercase tracking-[0.1em] text-[#6B6560]">
                      {p.published ? "Live" : "Draft"}{p.bestseller ? " · Best" : ""}{p.newArrival ? " · New" : ""}
                    </td>
                    <td className="py-2.5 text-right">
                      <button onClick={() => setDraft(p)} className="text-[10px] uppercase tracking-[0.12em] underline underline-offset-2">Edit</button>
                      <button onClick={() => remove(p.id)} className="ml-3 text-[10px] uppercase tracking-[0.12em] text-[#632B32] underline underline-offset-2">Delete</button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {filtered.length === 0 && <p className="py-8 text-center text-[12px] text-[#6B6560]">No products match this view.</p>}
        </div>
      </Card>
      {err && <p className="text-[11.5px] text-[#632B32]">{err}</p>}
    </div>
  );
}
