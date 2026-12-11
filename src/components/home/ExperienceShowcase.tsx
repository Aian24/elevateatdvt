"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight } from "lucide-react";
import { EXPERIENCE_PILLARS } from "@/data/site";
import {
  JetIcon,
  ScrollParallax,
  ScrollReveal,
  SectionFlybyJets,
  useHydrated,
} from "@/components/AirplaneAnimations";

export function ExperienceShowcase() {
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const [activeIndex, setActiveIndex] = useState(0);
  const current = EXPERIENCE_PILLARS[activeIndex];

  const handlePrev = () => {
    setActiveIndex((prev) =>
      prev === 0 ? EXPERIENCE_PILLARS.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setActiveIndex((prev) =>
      prev === EXPERIENCE_PILLARS.length - 1 ? 0 : prev + 1
    );
  };

  return (
    <section
      id="experience"
      aria-label="The Elevate Experience"
      className="relative py-20 sm:py-28 bg-[#080807] overflow-hidden"
    >
      <SectionFlybyJets variant="ascend" />
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <ScrollReveal>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.32em] text-[#d4a24c] mb-3">
                The Elevate Standard
              </div>
              <h2 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl leading-tight text-white">
                Designed around your schedule.
              </h2>
            </div>

            <div className="flex items-center gap-3">
              <span className="font-mono text-xs tracking-wider text-white/60 mr-2">
                {current.n} / 0{EXPERIENCE_PILLARS.length}
              </span>
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Previous pillar"
                className="p-3 rounded-sm border border-white/15 hover:border-[#d4a24c] text-white/80 hover:text-[#f2c977] transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Next pillar"
                className="p-3 rounded-sm border border-white/15 hover:border-[#d4a24c] text-white/80 hover:text-[#f2c977] transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </ScrollReveal>

        {/* Original Widescreen Stage + Full-Width 5-Card Flight Strip */}
        <ScrollReveal delay={0.08}>
          <div className="relative rounded-sm overflow-hidden border border-white/15 bg-[#11100d]">
            {/* Widescreen Visual Stage */}
            <ScrollParallax offset={22}>
              <div className="relative h-[420px] sm:h-[520px] lg:h-[580px] w-full overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.n}
                    initial={prefersReduced ? false : { opacity: 0, scale: 1.04 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={current.img}
                      alt={current.alt}
                      fill
                      sizes="100vw"
                      className="object-cover"
                      style={{ objectPosition: current.objPosition }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-[#080807]/95 via-[#080807]/55 to-transparent" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080807] via-transparent to-[#080807]/35" />
                  </motion.div>
                </AnimatePresence>

                {/* Animated Horizon Jet Silhouette across Stage */}
                {hydrated && !prefersReduced && (
                  <motion.div
                    key={`stage-jet-${current.n}`}
                    className="pointer-events-none absolute top-10 z-10 text-[#f2c977]/80 drop-shadow-[0_0_10px_rgba(212,162,76,0.9)]"
                    initial={{ left: "-4%", opacity: 0 }}
                    animate={{ left: "104%", opacity: [0, 1, 1, 0] }}
                    transition={{ duration: 4.5, ease: "easeInOut" }}
                  >
                    <JetIcon className="w-4 h-4" rotation={90} />
                  </motion.div>
                )}

                {/* Left Editorial Overlay Card */}
                <div className="relative z-10 h-full flex flex-col justify-end p-6 sm:p-10 lg:p-14 max-w-2xl">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={current.n}
                      initial={prefersReduced ? false : { opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, y: -10 }}
                      transition={{ duration: 0.35 }}
                      className="space-y-4"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-xs text-[#d4a24c]">
                          {current.n}
                        </span>
                        <span className="w-6 h-px bg-[#d4a24c]/60" />
                        <span className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#d4a24c]">
                          {current.kicker}
                        </span>
                      </div>

                      <h3 className="font-serif font-normal text-3xl sm:text-5xl lg:text-6xl text-white leading-[1.04]">
                        {current.titleA}{" "}
                        <span className="italic text-[#d4a24c]">
                          {current.titleB}
                        </span>
                      </h3>

                      <p className="text-sm sm:text-base font-light leading-relaxed text-white/80">
                        {current.body}
                      </p>

                      <div className="pt-1">
                        <span className="inline-block font-mono text-[10px] uppercase tracking-[0.24em] text-[#f2c977] border border-[#d4a24c]/60 bg-[#080807]/75 px-4 py-1.5 rounded-full">
                          {current.tag}
                        </span>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </div>
              </div>
            </ScrollParallax>

            {/* Bottom 5-Column Full-Width Selector Strip */}
            <div
              role="tablist"
              aria-label="Experience pillars"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 border-t border-white/15 divide-y sm:divide-y-0 sm:divide-x divide-white/10 bg-[#0c0b09]"
            >
              {EXPERIENCE_PILLARS.map((pillar, idx) => {
                const isSelected = idx === activeIndex;
                return (
                  <button
                    key={pillar.n}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setActiveIndex(idx)}
                    className={`relative text-left p-5 transition-colors cursor-pointer group ${isSelected ? "bg-[#17140f]" : "hover:bg-[#13110d]"
                      }`}
                  >
                    {isSelected && (
                      <motion.div
                        layoutId="experienceActiveBar"
                        className="absolute top-0 left-0 right-0 h-[2px] bg-[#d4a24c]"
                      />
                    )}
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className={`font-mono text-xs ${isSelected ? "text-[#d4a24c]" : "text-white/65"
                          }`}
                      >
                        {pillar.n}
                      </span>
                      {isSelected && (
                        <JetIcon className="w-3.5 h-3.5 text-[#f2c977]" rotation={45} />
                      )}
                    </div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d4a24c]/85 mb-1">
                      {pillar.kicker}
                    </div>
                    <div className="font-serif text-lg text-white group-hover:text-[#f2c977] transition-colors">
                      {pillar.titleA} {pillar.titleB}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Crawl-accessible summary of all 5 pillars in initial SSR HTML */}
            <dl className="sr-only">
              {EXPERIENCE_PILLARS.map((pillar) => (
                <div key={pillar.n}>
                  <dt>
                    {pillar.kicker}: {pillar.titleA} {pillar.titleB}
                  </dt>
                  <dd>{pillar.body}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-end gap-6 text-xs font-mono uppercase tracking-[0.18em]">
            <Link
              href="/membership/"
              className="inline-flex items-center gap-1.5 text-[#d4a24c] hover:text-[#f2c977] underline underline-offset-4 decoration-[#d4a24c]/55 transition-colors"
            >
              <span>Membership options</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
            <Link
              href="/fuel-handling/"
              className="inline-flex items-center gap-1.5 text-[#d4a24c] hover:text-[#f2c977] underline underline-offset-4 decoration-[#d4a24c]/55 transition-colors"
            >
              <span>On-site Jet-A &amp; handling</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
