import { readDB } from "@/lib/db";
import { CategoryManager } from "@/components/admin/CategoryManager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const db = await readDB();
  return <CategoryManager categories={db.categories} />;
}
