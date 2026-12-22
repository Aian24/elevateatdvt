"use client";

import { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/data/pages";
import { useHydrated } from "@/components/AirplaneAnimations";
import { trackGaEvent } from "@/lib/analytics";

export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="divide-y divide-white/12 border-y border-white/12 text-left">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `faq-panel-${idx}`;
        return (
          <div key={item.question} className="py-5">
            <button
              type="button"
              aria-expanded={isOpen}
              aria-controls={panelId}
              onClick={() => {
                if (!isOpen) {
                  trackGaEvent("faq_expand", {
                    question_index: idx + 1,
                    question: item.question,
                  });
                }
                setOpenIndex(isOpen ? null : idx);
              }}
              className="w-full flex items-center justify-between gap-4 text-left cursor-pointer group"
            >
              <span className="font-serif text-xl sm:text-2xl text-white group-hover:text-[#d4a24c] transition-colors">
                {item.question}
              </span>
              <ChevronDown
                className={`w-4 h-4 text-[#d4a24c] shrink-0 transition-transform duration-300 ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            <motion.div
              id={panelId}
              initial={false}
              animate={{
                height: isOpen ? "auto" : 0,
                opacity: isOpen ? 1 : 0,
              }}
              transition={{ duration: prefersReduced ? 0 : 0.25 }}
              aria-hidden={!isOpen}
              className="overflow-hidden"
            >
              <p className="mt-3 text-sm sm:text-base font-light leading-relaxed text-white/80">
                {item.answer}
              </p>
              {item.links && item.links.length > 0 && (
                <div className="mt-3 flex flex-wrap gap-3">
                  {item.links.map((lnk) => (
                    <Link
                      key={lnk.href}
                      href={lnk.href}
                      tabIndex={isOpen ? undefined : -1}
                      className="font-mono text-xs uppercase tracking-[0.18em] text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
                    >
                      {lnk.label}
                    </Link>
                  ))}
                </div>
              )}
            </motion.div>
          </div>
        );
      })}
    </div>
  );
}
