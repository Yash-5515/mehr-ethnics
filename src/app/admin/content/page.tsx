import { readDB } from "@/lib/db";
import { ContentManager } from "@/components/admin/ContentManager";

export const dynamic = "force-dynamic";

export default async function AdminContentPage() {
  const db = await readDB();
  const productNames = Object.fromEntries(db.products.map((p) => [p.id, p.name]));
  return (
    <ContentManager
      content={db.content}
      articles={db.articles}
      reviews={db.reviews}
      messages={db.messages}
      productNames={productNames}
    />
  );
}
