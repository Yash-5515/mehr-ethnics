import { readDB } from "@/lib/db";
import { MarketingManager } from "@/components/admin/MarketingManager";

export const dynamic = "force-dynamic";

export default async function AdminMarketingPage() {
  const db = await readDB();
  return <MarketingManager coupons={db.coupons} products={db.products} content={db.content} />;
}
