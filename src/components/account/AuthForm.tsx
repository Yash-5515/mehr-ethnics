"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";

export function AuthForm({ mode, next }: { mode: "login" | "register"; next?: string }) {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, next }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not sign you in.");
      router.push(data.redirect || "/account");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Please try again.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-3">
      {mode === "register" && (
        <input className="field" placeholder="Full name" aria-label="Full name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      )}
      <input className="field" type="email" placeholder="Email address" aria-label="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
      {mode === "register" && (
        <input className="field" inputMode="numeric" placeholder="Mobile number (optional)" aria-label="Mobile number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
      )}
      <input className="field" type="password" placeholder={mode === "register" ? "Password (8+ characters)" : "Password"} aria-label="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={mode === "register" ? 8 : undefined} />
      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? "Please wait…" : mode === "login" ? "Sign in" : "Create account"}
      </button>
      {error && <p className="text-[12px] text-burgundy">{error}</p>}
      <p className="pt-2 text-[11.5px] text-muted">
        {mode === "login" ? (
          <>
            New to Mehr Ethnics?{" "}
            <Link href="/register" className="underline underline-offset-2 hover:text-ink">Create an account</Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/login" className="underline underline-offset-2 hover:text-ink">Sign in</Link>
          </>
        )}
      </p>
    </form>
  );
}
