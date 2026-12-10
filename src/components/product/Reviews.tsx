"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { StarIcon } from "@/components/ui/Icons";
import { formatDate } from "@/lib/format";
import type { Review } from "@/lib/types";

export function ProductReviews({
  productId,
  reviews,
}: {
  productId: string;
  reviews: Review[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [form, setForm] = useState({ name: "", title: "", body: "" });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");
  const avg =
    reviews.length > 0
      ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length
      : 0;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId, rating, ...form }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not submit review");
      setState("done");
      setMsg("Thank you. Your review is with us and will appear after publication.");
      setForm({ name: "", title: "", body: "" });
      router.refresh();
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Please try again.");
    }
  }

  return (
    <section className="border-t border-line py-14">
      <div className="mx-auto max-w-site px-5 md:px-8">
        <div className="grid gap-8 md:grid-cols-12">
          <div className="md:col-span-4">
            <p className="eyebrow text-gold">Customer reviews</p>
            <h2 className="mt-3 font-serif text-[30px] leading-tight md:text-[38px]">
              {reviews.length > 0 ? `${avg.toFixed(1)} out of 5` : "Be the first to review"}
            </h2>
            {reviews.length > 0 ? (
              <>
                <div className="mt-2 flex gap-1 text-gold">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <StarIcon key={i} size={15} filled={i < Math.round(avg)} />
                  ))}
                </div>
                <p className="mt-2 text-[11.5px] text-muted">
                  Based on {reviews.length} verified {reviews.length === 1 ? "review" : "reviews"}
                </p>
              </>
            ) : (
              <p className="mt-3 max-w-xs text-[12.5px] leading-relaxed text-muted">
                Reviews are published only from customers who bought this piece. We do not
                write reviews ourselves.
              </p>
            )}
            <button onClick={() => setOpen((o) => !o)} className="btn btn-dark-outline mt-5">
              {open ? "Close form" : "Write a review"}
            </button>
          </div>

          <div className="md:col-span-8">
            {open && (
              <form onSubmit={submit} className="mb-8 border border-line bg-cream/50 p-5">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] uppercase tracking-[0.18em] text-muted">Your rating</span>
                  <div className="flex gap-1 text-gold">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n} stars`}>
                        <StarIcon size={18} filled={n <= rating} />
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" aria-label="Your name" className="field" />
                  <input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Review headline" aria-label="Review headline" className="field" />
                </div>
                <textarea
                  required
                  rows={4}
                  value={form.body}
                  onChange={(e) => setForm({ ...form, body: e.target.value })}
                  placeholder="How is the fabric, the colour and the finish?"
                  aria-label="Review body"
                  className="field mt-3 resize-none"
                />
                <div className="mt-3 flex items-center gap-4">
                  <button type="submit" disabled={state === "sending"} className="btn btn-primary">
                    {state === "sending" ? "Sending…" : "Submit review"}
                  </button>
                  {msg && (
                    <p className={`text-[11.5px] ${state === "error" ? "text-burgundy" : "text-forest"}`}>{msg}</p>
                  )}
                </div>
              </form>
            )}

            {reviews.length === 0 ? (
              <div className="border border-dashed border-line p-8 text-center">
                <p className="font-serif text-xl text-muted">No published reviews yet.</p>
              </div>
            ) : (
              <ul className="divide-y divide-line">
                {reviews.map((r) => (
                  <li key={r.id} className="py-5 first:pt-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="text-[12.5px]">{r.name}</span>
                        {r.verifiedPurchase && (
                          <span className="border border-gold/40 px-1.5 py-0.5 text-[8.5px] uppercase tracking-[0.12em] text-gold">
                            Verified
                          </span>
                        )}
                      </div>
                      <span className="text-[10.5px] text-muted">{formatDate(r.createdAt)}</span>
                    </div>
                    <div className="mt-1 flex gap-0.5 text-gold">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <StarIcon key={i} size={11} filled={i < r.rating} />
                      ))}
                    </div>
                    <p className="mt-2 font-serif text-[19px]">{r.title}</p>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{r.body}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
