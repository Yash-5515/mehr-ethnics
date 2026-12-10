"use client";

import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const ease = [0.22, 1, 0.36, 1] as const;

export function Hero({
  eyebrow,
  title,
  tagline,
  subtitle,
}: {
  eyebrow: string;
  title: string;
  tagline: string;
  subtitle: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["0%", reduce ? "0%" : "14%"]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, reduce ? 1 : 1.08]);
  const fade = useTransform(scrollYProgress, [0, 0.8], [1, reduce ? 1 : 0.35]);

  return (
    <section ref={ref} className="relative h-[92vh] min-h-[620px] w-full overflow-hidden bg-ink">
      <motion.div style={{ y, scale }} className="absolute inset-0">
        <Image
          src="/images/editorial/hero-veranda.webp"
          alt="Sunlit Jaipur veranda with Indian textiles"
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/45 via-ink/20 to-ink/70" />
      </motion.div>

      <motion.div
        style={{ opacity: fade }}
        className="relative flex h-full flex-col items-center justify-center px-5 text-center text-ivory"
      >
        <motion.p
          initial={reduce ? false : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.25, ease }}
          className="eyebrow text-ivory/70"
        >
          {eyebrow}
        </motion.p>

        <h1 className="mt-5 flex flex-col items-center leading-[0.95]">
          <span className="sr-only">{title}</span>
          <span className="overflow-hidden">
            <motion.span
              aria-hidden
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, delay: 0.35, ease }}
              className="block font-serif text-[13vw] tracking-[0.16em] pl-[0.16em] md:text-[8.2vw]"
            >
              MEHR
            </motion.span>
          </span>
          <span className="mt-1 overflow-hidden md:mt-2">
            <motion.span
              aria-hidden
              initial={reduce ? false : { y: "105%" }}
              animate={{ y: 0 }}
              transition={{ duration: 1.2, delay: 0.48, ease }}
              className="block text-[7.4vw] font-light tracking-[0.46em] pl-[0.46em] md:text-[4.6vw]"
            >
              ETHNICS
            </motion.span>
          </span>
        </h1>

        <motion.p
          initial={reduce ? false : { opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1.2, delay: 0.85 }}
          className="mt-6 font-serif text-xl italic text-ivory/90 md:mt-8 md:text-[28px]"
        >
          {tagline}
        </motion.p>

        <motion.p
          initial={reduce ? false : { opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1, ease }}
          className="mt-4 max-w-lg text-[12.5px] leading-relaxed text-ivory/75 md:max-w-xl md:text-[13.5px]"
        >
          {subtitle}
        </motion.p>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.15, ease }}
          className="mt-8 flex flex-col gap-3 sm:flex-row md:mt-10 md:gap-4"
        >
          <Link href="/sarees" className="btn btn-outline min-w-[210px]" data-cursor="explore">
            Explore Sarees
          </Link>
          <Link href="/home-furnishings" className="btn bg-ivory text-ink hover:bg-gold hover:text-ivory min-w-[210px]" data-cursor="explore">
            Explore Home Furnishings
          </Link>
        </motion.div>
      </motion.div>

      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-ivory/60">
        <motion.div
          animate={reduce ? {} : { y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2.4, ease: "easeInOut" }}
          className="flex flex-col items-center gap-2"
        >
          <span className="text-[8.5px] uppercase tracking-[0.3em]">Scroll</span>
          <span className="h-8 w-px bg-ivory/40" />
        </motion.div>
      </div>
    </section>
  );
}
