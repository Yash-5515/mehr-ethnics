import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSessionUser } from "@/lib/auth";
import { AuthForm } from "@/components/account/AuthForm";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const user = await getSessionUser();
  if (user) redirect(user.role === "admin" ? "/admin" : "/account");
  const { next } = await searchParams;
  return (
    <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 md:grid-cols-2 md:gap-16 md:py-24">
      <div>
        <p className="eyebrow text-gold">Welcome back</p>
        <h1 className="mt-3 font-serif text-[40px] leading-none md:text-[52px]">Sign in</h1>
        <p className="mt-4 max-w-sm text-[13px] leading-relaxed text-muted">
          Sign in to see your order history, saved pieces and delivery details. Guest
          checkout is always available.
        </p>
      </div>
      <AuthForm mode="login" next={next} />
    </div>
  );
}
