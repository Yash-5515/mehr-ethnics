"use client";

import { AnimatePresence, motion } from "framer-motion";
import { useShop } from "@/components/providers/ShopProvider";
import { CheckIcon } from "@/components/ui/Icons";

export function Toast() {
  const { toast } = useShop();
  return (
    <AnimatePresence>
      {toast && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 12 }}
          role="status"
          aria-live="polite"
          className="fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-3 bg-ink px-5 py-3 text-ivory shadow-xl"
        >
          <CheckIcon size={14} className="text-gold" />
          <span className="text-[11.5px] tracking-wide">{toast}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
