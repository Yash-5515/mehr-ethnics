import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { readDB } from "@/lib/db";
import { getSessionUser } from "@/lib/auth";
import { formatDate, inr } from "@/lib/format";
import { LogoutButton } from "@/components/account/LogoutButton";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "My Account",
  robots: { index: false, follow: false },
};

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/account");
  const db = await readDB();
  const orders = db.orders
    .filter((o) => o.userId === user.id || o.customer.email === user.email)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <div className="mx-auto max-w-site px-5 py-12 md:px-8 md:py-16">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-gold">My account</p>
          <h1 className="mt-2 font-serif text-[38px] leading-none md:text-[48px]">{user.name}</h1>
          <p className="mt-2 text-[12.5px] text-muted">{user.email}{user.phone ? ` · ${user.phone}` : ""}</p>
        </div>
        <div className="flex gap-3">
          <Link href="/wishlist" className="btn btn-dark-outline">Wishlist</Link>
          <LogoutButton />
        </div>
      </div>

      <div className="mt-10 grid gap-8 md:grid-cols-3">
        <div className="border border-line p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Orders placed</p>
          <p className="mt-2 font-serif text-3xl">{orders.length}</p>
        </div>
        <div className="border border-line p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Lifetime value</p>
          <p className="mt-2 font-serif text-3xl">
            {inr(orders.filter((o) => o.status !== "cancelled").reduce((n, o) => n + o.total, 0))}
          </p>
        </div>
        <div className="border border-line p-5">
          <p className="text-[10px] uppercase tracking-[0.18em] text-muted">Account type</p>
          <p className="mt-2 font-serif text-3xl capitalize">{user.role}</p>
        </div>
      </div>

      <h2 className="mt-12 font-serif text-2xl">Order history</h2>
      {orders.length === 0 ? (
        <div className="mt-4 border border-line bg-cream/50 px-6 py-12 text-center">
          <p className="font-serif text-xl">No orders yet.</p>
          <p className="mt-2 text-[12.5px] text-muted">Your first order will appear here with tracking.</p>
          <Link href="/sarees" className="btn btn-primary mt-5">Start with Sarees</Link>
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto border border-line">
          <table className="w-full min-w-[640px] text-[12.5px]">
            <thead className="bg-cream/70 text-left text-[9.5px] uppercase tracking-[0.16em] text-muted">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Items</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} className="border-t border-line">
                  <td className="px-4 py-3">{o.number}</td>
                  <td className="px-4 py-3 text-muted">{formatDate(o.createdAt)}</td>
                  <td className="px-4 py-3 text-muted">{o.items.reduce((n, i) => n + i.qty, 0)}</td>
                  <td className="px-4 py-3">{inr(o.total)}</td>
                  <td className="px-4 py-3 capitalize">
                    {o.status} ·{" "}
                    <span className={o.payment.status === "paid" || o.payment.status === "cod_due" ? "text-forest" : "text-burgundy"}>
                      {o.payment.status === "cod_due" ? "COD" : o.payment.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/order/${o.number}?phone=${o.customer.phone}`} className="underline underline-offset-2 hover:text-burgundy">
                      View
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
