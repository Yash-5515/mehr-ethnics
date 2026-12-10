"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { CloseIcon, ArrowLeftIcon, ArrowRightIcon, SearchIcon } from "@/components/ui/Icons";

export function ProductGallery({
  images,
  name,
  badge,
}: {
  images: string[];
  name: string;
  badge?: string;
}) {
  const [active, setActive] = useState(0);
  const [zoom, setZoom] = useState(false);
  const [lightbox, setLightbox] = useState(false);
  const [origin, setOrigin] = useState({ x: 50, y: 50 });
  const frame = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightbox(false);
      if (e.key === "ArrowRight") setActive((a) => (a + 1) % images.length);
      if (e.key === "ArrowLeft") setActive((a) => (a - 1 + images.length) % images.length);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightbox, images.length]);

  return (
    <div className="md:sticky md:top-24">
      <div className="flex flex-col-reverse gap-3 md:flex-row">
        <div className="flex gap-2 overflow-x-auto no-scrollbar md:w-[86px] md:flex-col md:overflow-visible">
          {images.map((src, i) => (
            <button
              key={src + i}
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={active === i}
              className={`relative aspect-[4/5] w-[64px] shrink-0 overflow-hidden border transition-colors md:w-full ${
                active === i ? "border-ink" : "border-transparent hover:border-line"
              }`}
            >
              <Image src={src} alt="" fill sizes="90px" className="object-cover" />
            </button>
          ))}
        </div>

        <div
          ref={frame}
          className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden bg-sand/20"
          onMouseEnter={() => setZoom(true)}
          onMouseLeave={() => setZoom(false)}
          onMouseMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setOrigin({
              x: ((e.clientX - r.left) / r.width) * 100,
              y: ((e.clientY - r.top) / r.height) * 100,
            });
          }}
          onClick={() => setLightbox(true)}
          data-cursor="view"
        >
          <motion.div
            className="absolute inset-0"
            animate={{ scale: zoom ? 1.35 : 1 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            style={{ transformOrigin: `${origin.x}% ${origin.y}%` }}
          >
            <Image
              src={images[active]}
              alt={`${name} — view ${active + 1}`}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 45vw"
              className="object-cover"
            />
          </motion.div>
          {badge && (
            <span className="absolute left-3 top-3 bg-ivory/95 px-2.5 py-1 text-[9px] uppercase tracking-[0.18em]">
              {badge}
            </span>
          )}
          <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1.5 bg-ivory/85 px-2.5 py-1.5 text-[9px] uppercase tracking-[0.16em] text-ink">
            <SearchIcon size={11} /> Zoom
          </span>
        </div>
      </div>

      <AnimatePresence>
        {lightbox && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[90] flex flex-col bg-ink/97"
            role="dialog"
            aria-modal="true"
            aria-label="Image gallery"
          >
            <div className="flex items-center justify-between px-5 py-4 text-ivory">
              <span className="text-[10px] uppercase tracking-[0.2em]">
                {active + 1} / {images.length}
              </span>
              <button onClick={() => setLightbox(false)} aria-label="Close gallery" className="p-2">
                <CloseIcon size={22} />
              </button>
            </div>
            <div className="relative flex-1">
              <Image src={images[active]} alt={`${name} — view ${active + 1}`} fill sizes="100vw" className="object-contain" />
            </div>
            <button
              onClick={() => setActive((a) => (a - 1 + images.length) % images.length)}
              aria-label="Previous image"
              className="absolute left-3 top-1/2 -translate-y-1/2 border border-ivory/30 p-3 text-ivory"
            >
              <ArrowLeftIcon size={18} />
            </button>
            <button
              onClick={() => setActive((a) => (a + 1) % images.length)}
              aria-label="Next image"
              className="absolute right-3 top-1/2 -translate-y-1/2 border border-ivory/30 p-3 text-ivory"
            >
              <ArrowRightIcon size={18} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
