import { readDB } from "@/lib/db";
import { DeliveryManager } from "@/components/admin/DeliveryManager";

export const dynamic = "force-dynamic";

export default async function AdminDeliveryPage() {
  const db = await readDB();
  return <DeliveryManager delivery={db.delivery} />;
}
