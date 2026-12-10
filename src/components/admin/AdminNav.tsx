"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { MenuIcon, CloseIcon } from "@/components/ui/Icons";

const links = [
  { href: "/admin", label: "Overview" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
  { href: "/admin/categories", label: "Categories" },
  { href: "/admin/marketing", label: "Marketing" },
  { href: "/admin/content", label: "Content & reviews" },
  { href: "/admin/delivery", label: "Delivery & COD" },
];

export function AdminNav({ userName }: { userName: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const inner = (
    <>
      <div className="border-b border-[#292724]/10 pb-5">
        <p className="font-serif text-[22px] tracking-[0.18em]">MEHR</p>
        <p className="text-[8px] uppercase tracking-[0.4em] text-[#A27B50]">Admin</p>
      </div>
      <nav className="mt-5 flex flex-col gap-0.5">
        {links.map((l) => {
          const active = l.href === "/admin" ? pathname === "/admin" : pathname.startsWith(l.href);
          return (
            <Link
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className={`flex items-center justify-between px-3 py-2.5 text-[12px] transition-colors ${
                active ? "bg-[#292724] text-[#F5F0E7]" : "text-[#292724]/75 hover:bg-[#292724]/5"
              }`}
            >
              {l.label}
              {active && <span className="h-1 w-1 rounded-full bg-[#A27B50]" />}
            </Link>
          );
        })}
      </nav>
      <div className="mt-auto pt-6 text-[10.5px] text-[#6B6560]">
        <p className="border-t border-[#292724]/10 pt-4">Signed in as</p>
        <p className="mt-1 text-[#292724]">{userName}</p>
        <button
          onClick={async () => {
            await fetch("/api/auth/logout", { method: "POST", redirect: "manual" });
            window.location.href = "/";
          }}
          className="mt-3 text-[10px] uppercase tracking-[0.16em] underline underline-offset-4"
        >
          Sign out
        </button>
      </div>
    </>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-[#292724]/10 bg-[#F3EEE5] px-4 py-3 lg:hidden">
        <span className="font-serif text-lg tracking-[0.2em]">MEHR ADMIN</span>
        <button onClick={() => setOpen(true)} aria-label="Open admin menu"><MenuIcon size={20} /></button>
      </div>
      <aside className="sticky top-0 hidden h-screen w-[230px] shrink-0 flex-col border-r border-[#292724]/10 bg-[#F3EEE5] px-4 py-6 lg:flex">
        {inner}
      </aside>
      {open && (
        <div className="fixed inset-0 z-[70] bg-[#F3EEE5] p-4 lg:hidden">
          <div className="flex justify-end">
            <button onClick={() => setOpen(false)} aria-label="Close admin menu"><CloseIcon size={22} /></button>
          </div>
          <div className="flex h-[90%] flex-col">{inner}</div>
        </div>
      )}
    </>
  );
}
