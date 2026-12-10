import Link from "next/link";
import { readDB } from "@/lib/db";
import { inr, formatDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverview() {
  const db = await readDB();
  const paidOrders = db.orders.filter((o) => o.status !== "cancelled");
  const revenue = paidOrders.reduce((n, o) => n + o.total, 0);
  const paidRevenue = db.orders
    .filter((o) => o.payment.status === "paid")
    .reduce((n, o) => n + o.total, 0);
  const aov = paidOrders.length ? Math.round(revenue / paidOrders.length) : 0;
  const pending = db.orders.filter((o) => o.status === "pending" || o.status === "confirmed").length;
  const lowStock = db.products.filter((p) => p.stock > 0 && p.stock <= 5);
  const pendingReviews = db.reviews.filter((r) => !r.approved);
  const unread = db.messages.filter((m) => !m.read);

  const salesByProduct = new Map<string, { name: string; qty: number; revenue: number }>();
  paidOrders.forEach((o) =>
    o.items.forEach((i) => {
      const cur = salesByProduct.get(i.productId) || { name: i.name, qty: 0, revenue: 0 };
      cur.qty += i.qty;
      cur.revenue += i.qty * i.price;
      salesByProduct.set(i.productId, cur);
    }),
  );
  const topProducts = [...salesByProduct.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const cards = [
    { label: "Revenue (all orders)", value: inr(revenue) },
    { label: "Collected online", value: inr(paidRevenue) },
    { label: "Orders", value: String(db.orders.length), note: `${pending} awaiting action` },
    { label: "Average order value", value: inr(aov) },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-[30px] leading-none">Overview</h1>
        <p className="mt-1 text-[11.5px] text-[#6B6560]">
          Live figures from your orders, products and customer activity.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="border border-[#292724]/10 bg-[#FAF7F1] p-4">
            <p className="text-[9.5px] uppercase tracking-[0.16em] text-[#6B6560]">{c.label}</p>
            <p className="mt-2 font-serif text-[26px] leading-none">{c.value}</p>
            {c.note && <p className="mt-1 text-[10.5px] text-[#A27B50]">{c.note}</p>}
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <section className="border border-[#292724]/10 bg-[#FAF7F1] lg:col-span-2">
          <header className="flex items-center justify-between border-b border-[#292724]/10 px-4 py-3">
            <h2 className="font-serif text-[19px]">Recent orders</h2>
            <Link href="/admin/orders" className="text-[10px] uppercase tracking-[0.16em] underline underline-offset-4">All orders</Link>
          </header>
          {db.orders.length === 0 ? (
            <p className="px-4 py-10 text-center text-[12px] text-[#6B6560]">
              No orders yet. Orders will appear here the moment a customer checks out.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[520px] text-[12px]">
                <thead className="text-left text-[9px] uppercase tracking-[0.14em] text-[#6B6560]">
                  <tr>
                    <th className="px-4 py-2">Order</th>
                    <th className="px-4 py-2">Customer</th>
                    <th className="px-4 py-2">Total</th>
                    <th className="px-4 py-2">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {db.orders.slice(0, 8).map((o) => (
                    <tr key={o.id} className="border-t border-[#292724]/10">
                      <td className="px-4 py-2.5">
                        <Link href={`/admin/orders?focus=${o.id}`} className="underline underline-offset-2">{o.number}</Link>
                        <p className="text-[10px] text-[#6B6560]">{formatDate(o.createdAt)}</p>
                      </td>
                      <td className="px-4 py-2.5">
                        {o.customer.name}
                        <p className="text-[10px] text-[#6B6560]">{o.address.pincode} · {o.payment.method === "cod" ? "COD" : "Online"}</p>
                      </td>
                      <td className="px-4 py-2.5">{inr(o.total)}</td>
                      <td className="px-4 py-2.5 capitalize">{o.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="space-y-4">
          <section className="border border-[#292724]/10 bg-[#FAF7F1] p-4">
            <h2 className="font-serif text-[19px]">Needs attention</h2>
            <ul className="mt-3 space-y-2 text-[12px]">
              <li className="flex justify-between">
                <span className="text-[#6B6560]">Orders pending</span>
                <Link href="/admin/orders" className="underline underline-offset-2">{pending}</Link>
              </li>
              <li className="flex justify-between">
                <span className="text-[#6B6560]">Low stock products</span>
                <Link href="/admin/products" className="underline underline-offset-2">{lowStock.length}</Link>
              </li>
              <li className="flex justify-between">
                <span className="text-[#6B6560]">Reviews to moderate</span>
                <Link href="/admin/content" className="underline underline-offset-2">{pendingReviews.length}</Link>
              </li>
              <li className="flex justify-between">
                <span className="text-[#6B6560]">Unread messages</span>
                <Link href="/admin/content" className="underline underline-offset-2">{unread.length}</Link>
              </li>
            </ul>
          </section>

          <section className="border border-[#292724]/10 bg-[#FAF7F1] p-4">
            <h2 className="font-serif text-[19px]">Bestsellers by revenue</h2>
            {topProducts.length === 0 ? (
              <p className="mt-2 text-[11.5px] text-[#6B6560]">Sales data appears after the first order.</p>
            ) : (
              <ul className="mt-3 space-y-2 text-[11.5px]">
                {topProducts.map((p) => (
                  <li key={p.name} className="flex justify-between gap-3 border-b border-[#292724]/10 pb-1.5">
                    <span className="truncate">{p.name}</span>
                    <span className="whitespace-nowrap text-[#6B6560]">{p.qty} · {inr(p.revenue)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      <section className="border border-[#292724]/10 bg-[#FAF7F1] p-4">
        <h2 className="font-serif text-[19px]">Catalogue</h2>
        <div className="mt-3 grid gap-3 text-[12px] sm:grid-cols-4">
          <div><p className="text-[9.5px] uppercase tracking-[0.14em] text-[#6B6560]">Published products</p><p className="mt-1 font-serif text-2xl">{db.products.filter((p) => p.published).length}</p></div>
          <div><p className="text-[9.5px] uppercase tracking-[0.14em] text-[#6B6560]">Categories</p><p className="mt-1 font-serif text-2xl">{db.categories.length}</p></div>
          <div><p className="text-[9.5px] uppercase tracking-[0.14em] text-[#6B6560]">Customers</p><p className="mt-1 font-serif text-2xl">{db.users.filter((u) => u.role === "customer").length}</p></div>
          <div><p className="text-[9.5px] uppercase tracking-[0.14em] text-[#6B6560]">Newsletter sign-ups</p><p className="mt-1 font-serif text-2xl">{db.newsletter.length}</p></div>
        </div>
      </section>
    </div>
  );
}
