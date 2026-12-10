"use client";

import { useEffect, useRef, useState } from "react";

const LABELS: Record<string, string> = {
  view: "View",
  explore: "Explore",
  drag: "Drag",
  add: "Add",
  open: "Open",
};

export function CustomCursor() {
  const dot = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<"idle" | "hover" | "label">("idle");
  const [label, setLabel] = useState("");
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const fine = window.matchMedia("(pointer: fine)").matches;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!fine || reduce) return;
    setEnabled(true);
    document.documentElement.classList.add("cursor-none-desktop");

    const pos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };
    const target = { ...pos };
    let raf = 0;

    const move = (e: PointerEvent) => {
      target.x = e.clientX;
      target.y = e.clientY;
      if (dot.current) {
        dot.current.style.transform = `translate3d(${e.clientX - 3}px, ${e.clientY - 3}px, 0)`;
      }
    };

    const loop = () => {
      pos.x += (target.x - pos.x) * 0.16;
      pos.y += (target.y - pos.y) * 0.16;
      if (ring.current) {
        const r = ring.current.offsetWidth / 2;
        ring.current.style.transform = `translate3d(${pos.x - r}px, ${pos.y - r}px, 0)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    const over = (e: PointerEvent) => {
      const el = (e.target as HTMLElement)?.closest?.(
        "[data-cursor],a,button,input,select,textarea,label",
      ) as HTMLElement | null;
      if (!el) {
        setMode("idle");
        setLabel("");
        return;
      }
      const key = el.dataset.cursor;
      if (key && LABELS[key]) {
        setLabel(LABELS[key]);
        setMode(key === "view" || key === "explore" || key === "drag" || key === "add" || key === "open" ? "label" : "hover");
      } else {
        setMode("hover");
        setLabel("");
      }
    };

    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerover", over, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerover", over);
      document.documentElement.classList.remove("cursor-none-desktop");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div ref={dot} className="cursor-dot" aria-hidden />
      <div ref={ring} className="cursor-ring" data-mode={mode} aria-hidden>
        <span className="cursor-label">{label}</span>
      </div>
    </>
  );
}
