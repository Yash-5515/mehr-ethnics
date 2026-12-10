import type { CartLine, Product, VariantGroup } from "./types";

export type ResolvedVariant = {
  label: string;
  price: number;
  mrp?: number;
  stock: number;
  options: Record<string, string>;
};

export function defaultSelection(product: Product): Record<string, string> {
  const sel: Record<string, string> = {};
  product.variants.forEach((g) => {
    const first = g.options.find((o) => o.stock > 0) || g.options[0];
    if (first) sel[g.name] = first.id;
  });
  return sel;
}

export function resolveVariant(
  product: Product,
  selection: Record<string, string>,
): ResolvedVariant {
  let price = product.price;
  let mrp = product.mrp;
  let stock = product.stock;
  const labels: string[] = [];
  const used: Record<string, string> = {};

  product.variants.forEach((group: VariantGroup) => {
    const chosenId = selection[group.name];
    const option =
      group.options.find((o) => o.id === chosenId) || group.options[0];
    if (!option) return;
    used[group.name] = option.id;
    labels.push(option.label);
    if (typeof option.price === "number") price = option.price;
    if (typeof option.mrp === "number") mrp = option.mrp;
    if (option.stock >= 0 && option.stock < stock) stock = option.stock;
  });

  if (product.variants.length === 0) stock = product.stock;

  return {
    label: labels.join(" · "),
    price,
    mrp,
    stock: Math.max(0, stock),
    options: used,
  };
}

export function lineKey(line: CartLine) {
  const variant = Object.entries(line.variant)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}:${v}`)
    .join("|");
  return `${line.productId}__${variant}`;
}
