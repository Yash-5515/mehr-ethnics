"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function TrackForm() {
  const router = useRouter();
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ number, phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Order not found.");
      router.push(`/order/${data.number}?phone=${phone}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not find this order.");
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-8 space-y-3">
      <input
        className="field"
        placeholder="Order number (e.g. ME-202601-ABCDE)"
        aria-label="Order number"
        value={number}
        onChange={(e) => setNumber(e.target.value.toUpperCase())}
        required
      />
      <input
        className="field"
        inputMode="numeric"
        placeholder="Mobile number used at checkout"
        aria-label="Mobile number"
        value={phone}
        onChange={(e) => setPhone(e.target.value.replace(/\D/g, "").slice(0, 10))}
        required
      />
      <button type="submit" disabled={loading} className="btn btn-primary w-full">
        {loading ? "Looking…" : "Track order"}
      </button>
      {error && <p className="text-[12px] text-burgundy">{error}</p>}
    </form>
  );
}
