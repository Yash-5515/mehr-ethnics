import { readDB } from "@/lib/db";
import { OrderManager } from "@/components/admin/OrderManager";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ focus?: string }>;
}) {
  const { focus } = await searchParams;
  const db = await readDB();
  const orders = [...db.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return <OrderManager orders={orders} focus={focus} />;
}
