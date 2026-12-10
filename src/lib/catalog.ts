import type { Category, DB, Product } from "./types";

export type CategoryNode = Category & { children: Category[] };

export function categoryTree(db: DB, division?: "sarees" | "home"): CategoryNode[] {
  const all = [...db.categories]
    .filter((c) => (division ? c.division === division : true))
    .sort((a, b) => a.order - b.order);
  return all
    .filter((c) => c.parentSlug === null)
    .map((root) => ({
      ...root,
      children: all.filter((c) => c.parentSlug === root.slug),
    }));
}

export function getCategory(db: DB, slug: string) {
  return db.categories.find((c) => c.slug === slug);
}

export function descendantSlugs(db: DB, slug: string): string[] {
  const out = [slug];
  const queue = [slug];
  while (queue.length) {
    const current = queue.shift()!;
    db.categories
      .filter((c) => c.parentSlug === current)
      .forEach((child) => {
        out.push(child.slug);
        queue.push(child.slug);
      });
  }
  return out;
}

export function productsInCategory(db: DB, slug: string): Product[] {
  const ids = new Set(
    db.categories
      .filter((c) => descendantSlugs(db, slug).includes(c.slug))
      .map((c) => c.id),
  );
  const cat = getCategory(db, slug);
  return db.products.filter(
    (p) =>
      p.published &&
      (ids.has(p.categoryId) || p.collectionSlugs.includes(slug) || (cat && p.categoryId === cat.id)),
  );
}

export function publishedProducts(db: DB) {
  return db.products.filter((p) => p.published);
}

export function getProduct(db: DB, slug: string) {
  return db.products.find((p) => p.slug === slug);
}

export function filterProducts(
  products: Product[],
  filters: {
    priceMax?: number;
    colours?: string[];
    fabrics?: string[];
    patterns?: string[];
    sizes?: string[];
    occasions?: string[];
    inStock?: boolean;
  },
) {
  return products.filter((p) => {
    if (filters.priceMax && p.price > filters.priceMax) return false;
    if (filters.inStock && p.stock <= 0) return false;
    if (filters.fabrics?.length && !filters.fabrics.includes(p.fabric)) return false;
    if (filters.patterns?.length && !filters.patterns.includes(p.pattern)) return false;
    if (filters.occasions?.length && p.occasion && !filters.occasions.includes(p.occasion))
      return false;
    if (filters.colours?.length) {
      const has = p.variants
        .flatMap((g) => g.options)
        .some((o) => filters.colours!.includes(o.label));
      if (!has) return false;
    }
    if (filters.sizes?.length) {
      const has = p.variants
        .filter((g) => g.type === "size" || g.type === "length")
        .flatMap((g) => g.options)
        .some((o) => filters.sizes!.includes(o.label));
      if (!has) return false;
    }
    return true;
  });
}

export function facetValues(products: Product[]) {
  const uniq = (arr: string[]) => Array.from(new Set(arr)).sort();
  return {
    fabrics: uniq(products.map((p) => p.fabric)),
    patterns: uniq(products.map((p) => p.pattern)),
    colours: uniq(
      products.flatMap((p) =>
        p.variants.filter((g) => g.type === "colour").flatMap((g) => g.options.map((o) => o.label)),
      ),
    ),
    sizes: uniq(
      products.flatMap((p) =>
        p.variants
          .filter((g) => g.type === "size" || g.type === "length")
          .flatMap((g) => g.options.map((o) => o.label)),
      ),
    ),
    occasions: uniq(products.map((p) => p.occasion).filter(Boolean) as string[]),
    maxPrice: Math.max(0, ...products.map((p) => p.price)),
  };
}

export function sortProducts(products: Product[], sort: string) {
  const list = [...products];
  switch (sort) {
    case "price-asc":
      return list.sort((a, b) => a.price - b.price);
    case "price-desc":
      return list.sort((a, b) => b.price - a.price);
    case "newest":
      return list.sort(
        (a, b) => Number(b.newArrival) - Number(a.newArrival) || b.createdAt.localeCompare(a.createdAt),
      );
    case "bestselling":
      return list.sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
    default:
      return list;
  }
}
