"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function Card({
  title,
  subtitle,
  children,
  actions,
}: {
  title?: string;
  subtitle?: string;
  children: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <section className="border border-[#292724]/10 bg-[#FAF7F1]">
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[#292724]/10 px-4 py-3">
          <div>
            {title && <h2 className="font-serif text-[19px] leading-none">{title}</h2>}
            {subtitle && <p className="mt-1 text-[10.5px] text-[#6B6560]">{subtitle}</p>}
          </div>
          {actions}
        </header>
      )}
      <div className="p-4">{children}</div>
    </section>
  );
}

export function Label({ children }: { children: React.ReactNode }) {
  return <span className="mb-1 block text-[9.5px] uppercase tracking-[0.14em] text-[#6B6560]">{children}</span>;
}

export function Text({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
  className = "",
}: {
  label: string;
  value: string | number;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <Label>{label}</Label>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px] outline-none focus:border-[#632B32]"
      />
    </label>
  );
}

export function Area({
  label,
  value,
  onChange,
  rows = 4,
  className = "",
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  className?: string;
  placeholder?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <Label>{label}</Label>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full resize-y border border-[#292724]/20 bg-white px-2.5 py-2 text-[12.5px] leading-relaxed outline-none focus:border-[#632B32]"
      />
    </label>
  );
}

export function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-2 text-[12px]">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="accent-[#632B32]" />
      {label}
    </label>
  );
}

export function Row({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`grid gap-3 sm:grid-cols-2 ${className}`}>{children}</div>;
}

export function SaveBar({
  onSave,
  onDelete,
  saving,
  msg,
}: {
  onSave: () => void;
  onDelete?: () => void;
  saving: boolean;
  msg: string;
}) {
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[#292724]/10 pt-3">
      <button
        onClick={onSave}
        disabled={saving}
        className="bg-[#632B32] px-5 py-2.5 text-[10px] uppercase tracking-[0.18em] text-[#F5F0E7] disabled:opacity-50"
      >
        {saving ? "Saving…" : "Save changes"}
      </button>
      {onDelete && (
        <button
          onClick={onDelete}
          className="border border-[#632B32]/40 px-4 py-2.5 text-[10px] uppercase tracking-[0.16em] text-[#632B32]"
        >
          Delete
        </button>
      )}
      {msg && <span className="text-[11px] text-[#303B32]">{msg}</span>}
    </div>
  );
}

export function useAdminSave() {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  async function save(url: string, method: "POST" | "PUT" | "PATCH" | "DELETE", body: unknown) {
    setSaving(true);
    setMsg("");
    setErr("");
    try {
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: method === "DELETE" ? undefined : JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Could not save.");
      setMsg("Saved.");
      router.refresh();
      return data;
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Could not save.");
      return null;
    } finally {
      setSaving(false);
    }
  }

  return { save, saving, msg, err };
}

export function UploadField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  return (
    <div>
      <Label>{label}</Label>
      <div className="flex gap-2">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="/images/… or https://…"
          className="w-full border border-[#292724]/20 bg-white px-2.5 py-2 text-[12px] outline-none focus:border-[#632B32]"
        />
        <label className="flex cursor-pointer items-center whitespace-nowrap border border-[#292724]/25 px-3 text-[10px] uppercase tracking-[0.12em]">
          {busy ? "…" : "Upload"}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              setBusy(true);
              setError("");
              const fd = new FormData();
              fd.append("file", file);
              try {
                const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
                const data = await res.json();
                if (!res.ok) throw new Error(data.error || "Upload failed");
                onChange(data.url);
              } catch (err) {
                setError(err instanceof Error ? err.message : "Upload failed");
              } finally {
                setBusy(false);
              }
            }}
          />
        </label>
      </div>
      {error && <p className="mt-1 text-[10.5px] text-[#632B32]">{error}</p>}
    </div>
  );
}
