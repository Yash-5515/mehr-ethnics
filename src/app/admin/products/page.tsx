import { readDB } from "@/lib/db";
import { ProductManager } from "@/components/admin/ProductManager";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const db = await readDB();
  return <ProductManager products={db.products} categories={db.categories} />;
}
