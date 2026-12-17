"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { FACILITY_GALLERY } from "@/data/site";
import {
  ScrollParallax,
  ScrollReveal,
  SectionFlybyJets,
  useHydrated,
} from "@/components/AirplaneAnimations";

export function FacilityGallery() {
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const [featuredIdx, setFeaturedIdx] = useState(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const featured = FACILITY_GALLERY[featuredIdx];
  const lightboxSpace =
    lightboxIdx !== null ? FACILITY_GALLERY[lightboxIdx] : null;

  useEffect(() => {
    if (lightboxIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxIdx(null);
      if (e.key === "ArrowRight")
        setLightboxIdx((i) =>
          i === null ? 0 : (i + 1) % FACILITY_GALLERY.length
        );
      if (e.key === "ArrowLeft")
        setLightboxIdx((i) =>
          i === null
            ? 0
            : (i - 1 + FACILITY_GALLERY.length) % FACILITY_GALLERY.length
        );
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lightboxIdx]);

  return (
    <section
      id="facility"
      aria-label="Inside the Facility"
      className="relative bg-[#0b0a08] py-20 sm:py-28 overflow-hidden"
    >
      <SectionFlybyJets variant="cross" />
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24">
        <ScrollReveal>
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-3xl">
              <div className="font-mono text-[11px] uppercase tracking-[0.32em] text-[#d4a24c] mb-3">
                Inside the Facility
              </div>
              <h2 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.03] text-white">
                A private world past the ramp.
              </h2>
            </div>

            <div className="max-w-md space-y-3">
              <p className="text-sm sm:text-base font-light leading-relaxed text-white/75">
                Lounge, café, and boardroom — every square foot designed around
                the way you actually travel.
              </p>
              <Link
                href="/facility/"
                className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#d4a24c] hover:text-[#f2c977] underline underline-offset-4 decoration-[#d4a24c]/55 transition-colors"
              >
                <span>Explore facility details</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </ScrollReveal>

        {/* Original Asymmetric Architectural Showcase Layout */}
        <ScrollReveal delay={0.08}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Left: Large Architectural Spotlight matching exact height of the 5 right boxes */}
            <ScrollParallax
              offset={18}
              className="lg:col-span-7 flex"
              innerClassName="w-full h-full flex"
            >
              <div className="relative w-full h-full rounded-sm overflow-hidden border border-white/15 bg-[#11100d] min-h-[380px] flex flex-col justify-end group">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={featured.id}
                    initial={prefersReduced ? false : { opacity: 0.3, scale: 1.03 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={prefersReduced ? undefined : { opacity: 0.3 }}
                    transition={{ duration: 0.45 }}
                    className="absolute inset-0"
                  >
                    <Image
                      src={featured.img}
                      alt={`${featured.title} — ${featured.tag} at Elevate at DVT`}
                      fill
                      sizes="(max-width: 1024px) 100vw, 58vw"
                      className="object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#080807] via-[#080807]/72 to-[#080807]/15" />
                  </motion.div>
                </AnimatePresence>

                <button
                  type="button"
                  onClick={() => setLightboxIdx(featuredIdx)}
                  aria-label={`Inspect ${featured.title} full screen`}
                  className="absolute top-5 right-5 z-20 inline-flex items-center gap-2 bg-[#080807]/75 hover:bg-[#d4a24c] text-white hover:text-[#080807] border border-white/20 px-3.5 py-2 rounded-sm font-mono text-[10px] uppercase tracking-[0.2em] backdrop-blur-md transition-colors cursor-pointer"
                >
                  <Expand className="w-3.5 h-3.5" />
                  <span>Inspect</span>
                </button>

                <div className="relative z-10 p-6 sm:p-9 max-w-xl">
                  <div className="font-mono text-[11px] uppercase tracking-[0.28em] text-[#d4a24c] mb-2">
                    0{featuredIdx + 1} · {featured.tag}
                  </div>
                  <h3 className="font-serif text-3xl sm:text-4xl text-white mb-2">
                    {featured.title}
                  </h3>
                  <p className="text-sm sm:text-base font-light text-white/80 leading-relaxed">
                    {featured.description}
                  </p>
                </div>
              </div>
            </ScrollParallax>

            {/* Right: 5 Interactive Space Thumbnails */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
              {FACILITY_GALLERY.map((item, idx) => {
                const isActive = idx === featuredIdx;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFeaturedIdx(idx)}
                    onDoubleClick={() => setLightboxIdx(idx)}
                    className={`flex items-center gap-4 p-3 rounded-sm border text-left transition-all cursor-pointer ${isActive
                      ? "border-[#d4a24c] bg-[#161410]"
                      : "border-white/12 bg-[#100f0d] hover:border-white/30"
                      }`}
                  >
                    <div className="relative w-24 sm:w-28 aspect-[4/3] rounded-sm overflow-hidden shrink-0 bg-[#080807]">
                      <Image
                        src={item.img}
                        alt={item.title}
                        fill
                        sizes="120px"
                        className="object-cover"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#d4a24c]">
                          0{idx + 1} · {item.tag}
                        </span>
                      </div>
                      <div className="font-serif text-xl text-white truncate mt-0.5">
                        {item.title}
                      </div>
                      <p className="text-xs font-light text-white/75 line-clamp-1 mt-0.5">
                        {item.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>
      </div>

      {/* Interactive Lightbox */}
      <AnimatePresence>
        {lightboxSpace && lightboxIdx !== null && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLightboxIdx(null)}
            className="fixed inset-0 z-50 bg-[#080807]/92 backdrop-blur-md flex items-center justify-center p-4 sm:p-8"
            role="dialog"
            aria-modal="true"
            aria-label={lightboxSpace.title}
          >
            <motion.div
              initial={prefersReduced ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReduced ? undefined : { scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-5xl w-full bg-[#11100d] border border-[#d4a24c]/35 rounded-sm overflow-hidden shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close gallery preview"
                className="absolute top-4 right-4 z-20 p-2 rounded-full bg-[#080807]/85 border border-white/20 text-white hover:text-[#d4a24c] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="relative aspect-[16/9] bg-[#080807]">
                <Image
                  src={lightboxSpace.img}
                  alt={lightboxSpace.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 1024px"
                  className="object-cover"
                />
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + FACILITY_GALLERY.length) %
                      FACILITY_GALLERY.length
                    )
                  }
                  aria-label="Previous photo"
                  className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#080807]/80 border border-white/25 text-white hover:border-[#d4a24c] cursor-pointer"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % FACILITY_GALLERY.length)
                  }
                  aria-label="Next photo"
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#080807]/80 border border-white/25 text-white hover:border-[#d4a24c] cursor-pointer"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-t border-white/10">
                <div>
                  <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#d4a24c]">
                    {lightboxSpace.tag}
                  </div>
                  <h3 className="font-serif text-2xl sm:text-3xl text-white mt-1">
                    {lightboxSpace.title}
                  </h3>
                  <p className="text-sm font-light text-white/75 mt-1">
                    {lightboxSpace.description}
                  </p>
                </div>
                <span className="font-mono text-xs text-white/70 shrink-0">
                  0{lightboxIdx + 1} / 0{FACILITY_GALLERY.length}
                </span>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
