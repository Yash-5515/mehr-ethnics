"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Horizontally draggable / swipeable row.
 * Mouse drag, trackpad, touch and arrow keys all move the same scroller.
 */
export function DragRow({
  children,
  className = "",
  ariaLabel,
}: {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState(false);
  const start = useRef({ x: 0, left: 0, moved: false });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") el.scrollBy({ left: 320, behavior: "smooth" });
      if (e.key === "ArrowLeft") el.scrollBy({ left: -320, behavior: "smooth" });
    };
    el.addEventListener("keydown", onKey);
    return () => el.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={ariaLabel}
      tabIndex={0}
      data-cursor="drag"
      className={`drag-row no-scrollbar focus:outline-none focus-visible:ring-1 focus-visible:ring-gold ${className}`}
      data-dragging={dragging}
      onPointerDown={(e) => {
        if (e.pointerType !== "mouse") return;
        const el = ref.current!;
        start.current = { x: e.clientX, left: el.scrollLeft, moved: false };
        setDragging(true);
      }}
      onPointerMove={(e) => {
        if (!dragging || e.pointerType !== "mouse") return;
        const el = ref.current!;
        const dx = e.clientX - start.current.x;
        if (Math.abs(dx) > 4) start.current.moved = true;
        el.scrollLeft = start.current.left - dx;
      }}
      onPointerUp={() => setDragging(false)}
      onPointerLeave={() => setDragging(false)}
      onClickCapture={(e) => {
        if (start.current.moved) {
          e.preventDefault();
          e.stopPropagation();
          start.current.moved = false;
        }
      }}
    >
      {children}
    </div>
  );
}
