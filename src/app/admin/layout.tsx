import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AdminNav } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin — Mehr Ethnics",
  robots: { index: false, follow: false },
};

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin");
  if (user.role !== "admin") redirect("/account");

  return (
    <div className="admin-shell bg-[#F3EEE5]">
      <div className="mx-auto flex max-w-[1700px] flex-col lg:flex-row">
        <AdminNav userName={user.name} />
        <div className="min-w-0 flex-1 px-4 py-6 md:px-8 md:py-9">
          <div className="mb-6 flex items-center justify-between">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#6B6560]">Mehr Ethnics · Control room</p>
            <Link href="/" className="text-[10px] uppercase tracking-[0.18em] underline underline-offset-4">
              View storefront
            </Link>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
