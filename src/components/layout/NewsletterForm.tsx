"use client";

import { useState } from "react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong");
      setState("done");
      setMsg("You are on the list. Thank you.");
      setEmail("");
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="w-full">
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Your email address"
          aria-label="Email address for newsletter"
          className="h-12 flex-1 border border-ivory/25 bg-transparent px-4 text-[13px] text-ivory outline-none placeholder:text-ivory/35 focus:border-gold"
        />
        <button
          type="submit"
          disabled={state === "sending"}
          className="h-12 border border-gold bg-gold/10 px-6 text-[10px] uppercase tracking-[0.22em] text-ivory transition-colors hover:bg-gold hover:text-ink disabled:opacity-50"
        >
          {state === "sending" ? "Adding…" : "Subscribe"}
        </button>
      </div>
      {msg && (
        <p className={`mt-2 text-[11.5px] ${state === "error" ? "text-red-300" : "text-gold"}`}>
          {msg}
        </p>
      )}
    </form>
  );
}
