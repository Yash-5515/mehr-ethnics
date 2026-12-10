"use client";

import { useState } from "react";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "Order", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [msg, setMsg] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not send your message.");
      setState("done");
      setMsg("Thank you. Your message is with us and we will reply during support hours.");
      setForm({ name: "", email: "", phone: "", subject: "Order", message: "" });
    } catch (err) {
      setState("error");
      setMsg(err instanceof Error ? err.message : "Please try again.");
    }
  }

  return (
    <form onSubmit={submit} className="border border-line bg-cream/40 p-6 md:p-8">
      <p className="font-serif text-2xl">Write to us</p>
      <p className="mt-1 text-[11.5px] text-muted">We reply within one working day.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <input required className="field" placeholder="Your name" aria-label="Your name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input required type="email" className="field" placeholder="Email address" aria-label="Email address" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="field" inputMode="numeric" placeholder="Mobile (optional)" aria-label="Mobile number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/\D/g, "").slice(0, 10) })} />
        <select className="field" aria-label="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
          <option>Order</option>
          <option>Product & fabric advice</option>
          <option>Home furnishing / bulk</option>
          <option>Returns</option>
          <option>Other</option>
        </select>
      </div>
      <textarea required rows={5} className="field mt-3 resize-none" placeholder="How can we help?" aria-label="Message" value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
      <button type="submit" disabled={state === "sending"} className="btn btn-primary mt-4">
        {state === "sending" ? "Sending…" : "Send message"}
      </button>
      {msg && <p className={`mt-3 text-[12px] ${state === "error" ? "text-burgundy" : "text-forest"}`}>{msg}</p>}
    </form>
  );
}
