"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { Pause, Play, Phone } from "lucide-react";
import { SITE } from "@/data/site";
import { TrackedAnchor } from "@/components/TrackedAnchor";
import {
  HeroFlightPath,
  JetIcon,
  useHydrated,
} from "@/components/AirplaneAnimations";

export function HeroSection() {
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [isPlaying, setIsPlaying] = useState(true);
  const userPausedRef = useRef(false);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || prefersReduced) {
      return;
    }

    let cancelled = false;
    let holdTimer: ReturnType<typeof setTimeout> | null = null;

    const loadAndPlay = () => {
      if (cancelled || userPausedRef.current) return;
      if (!v.querySelector("source")) {
        const s1 = document.createElement("source");
        s1.src = "/assets/video/elevate-hangar-hero.mp4";
        s1.type = "video/mp4";
        const s2 = document.createElement("source");
        s2.src = "/assets/video/elevate-hangar-hero.webm";
        s2.type = "video/webm";
        v.appendChild(s1);
        v.appendChild(s2);
        v.load();
      }
      const p = v.play();
      if (p && typeof p.catch === "function") {
        p.catch(() => {
          if (!cancelled) setIsPlaying(false);
        });
      }
    };

    const onReady = () => {
      if (!cancelled) setVideoReady(true);
    };

    const onEnded = () => {
      if (cancelled || userPausedRef.current) return;
      setVideoReady(false);
      holdTimer = setTimeout(() => {
        if (cancelled || userPausedRef.current) return;
        v.currentTime = 0;
        const p = v.play();
        if (p && typeof p.catch === "function") p.catch(() => { });
        setVideoReady(true);
      }, 6500);
    };

    v.addEventListener("loadeddata", onReady);
    v.addEventListener("canplay", onReady);
    v.addEventListener("ended", onEnded);

    let idleTimer: ReturnType<typeof setTimeout> | null = null;
    const interactionEvents = [
      "pointerdown",
      "scroll",
      "keydown",
      "touchstart",
    ] as const;

    const triggerOnce = () => {
      if (idleTimer) {
        clearTimeout(idleTimer);
        idleTimer = null;
      }
      for (const evt of interactionEvents) {
        window.removeEventListener(evt, triggerOnce);
      }
      loadAndPlay();
    };

    for (const evt of interactionEvents) {
      window.addEventListener(evt, triggerOnce, { once: true, passive: true });
    }
    idleTimer = setTimeout(triggerOnce, 4500);

    return () => {
      cancelled = true;
      if (idleTimer) clearTimeout(idleTimer);
      if (holdTimer) clearTimeout(holdTimer);
      for (const evt of interactionEvents) {
        window.removeEventListener(evt, triggerOnce);
      }
      v.removeEventListener("loadeddata", onReady);
      v.removeEventListener("canplay", onReady);
      v.removeEventListener("ended", onEnded);
    };
  }, [prefersReduced]);

  const toggleVideo = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) {
      userPausedRef.current = false;
      setIsPlaying(true);
      if (!v.querySelector("source")) {
        const s1 = document.createElement("source");
        s1.src = "/assets/video/elevate-hangar-hero.mp4";
        s1.type = "video/mp4";
        const s2 = document.createElement("source");
        s2.src = "/assets/video/elevate-hangar-hero.webm";
        s2.type = "video/webm";
        v.appendChild(s1);
        v.appendChild(s2);
        v.load();
      }
      const p = v.play();
      if (p && typeof p.then === "function") {
        p.then(() => setVideoReady(true)).catch(() => setIsPlaying(false));
      }
    } else {
      userPausedRef.current = true;
      v.pause();
      setIsPlaying(false);
      setVideoReady(false);
    }
  };

  return (
    <section
      id="top"
      aria-label="Elevate hangar hero"
      className="relative min-h-[94vh] sm:min-h-screen flex items-center overflow-hidden bg-[#080807]"
    >
      {/* Background media */}
      <div className="absolute inset-0 overflow-hidden z-0">
        <video
          ref={videoRef}
          muted
          playsInline
          preload="none"
          disablePictureInPicture
          aria-hidden="true"
          className={`absolute inset-0 w-full h-full object-cover object-center scale-105 transition-opacity duration-1000 ${videoReady ? "opacity-100" : "opacity-0"
            }`}
        />
        <Image
          src="/assets/hero-lcp.webp"
          alt="Elevate at DVT private hangar lounge interior at Deer Valley Airport"
          fill
          priority
          fetchPriority="high"
          sizes="(max-width: 1280px) 100vw, 1280px"
          className={`object-cover object-center transition-opacity duration-700 ${videoReady ? "opacity-0 pointer-events-none" : "opacity-100"
            }`}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#080807]/75 via-[#080807]/40 to-[#080807]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080807]/92 via-[#080807]/65 to-transparent" />
      </div>

      {/* Animated GIF-style flying airplane & contrail across hero sky */}
      <HeroFlightPath className="absolute inset-x-0 top-14 sm:top-20 h-72 z-[2] opacity-95" />

      {/* Wide Content with Left/Right Margins — immediately visible at SSR for fast LCP */}
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24 pt-28 pb-24">
        <div className="max-w-4xl">
          <div className="inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.34em] text-[#d4a24c] mb-6">
            <span className="w-8 h-px bg-[#d4a24c]" />
            <span>{SITE.address.airpark}</span>
          </div>

          <h1 className="font-serif font-normal text-5xl sm:text-7xl lg:text-[86px] leading-[1.02] tracking-tight text-white">
            Personalized aviation,
            <br />
            in absolute <span className="italic text-[#d4a24c]">privacy</span>.
          </h1>

          <p className="mt-6 text-base sm:text-xl font-light leading-relaxed text-white/80 max-w-2xl">
            The premier luxury hangar at DVT — discreet, sophisticated, seamless.
            A private facility built for those who value their time, and their
            privacy.
          </p>

          <div className="mt-10 flex flex-wrap items-center gap-5">
            <Link
              href="/#contact"
              className="group inline-flex items-center gap-3 bg-[#d4a24c] hover:bg-[#f2c977] text-[#080807] text-xs font-semibold uppercase tracking-[0.22em] px-8 py-4 rounded-sm transition-colors"
            >
              <span>Request access</span>
              <JetIcon
                className="w-3.5 h-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                rotation={45}
              />
            </Link>

            <TrackedAnchor
              href={SITE.phoneHref}
              eventName="contact_click"
              eventParams={{
                method: "phone",
                contact_type: "phone",
                location: "hero",
              }}
              className="inline-flex items-center gap-2.5 font-mono text-xs tracking-[0.16em] text-white/85 hover:text-[#f2c977] border border-white/25 hover:border-[#d4a24c] px-6 py-4 rounded-sm backdrop-blur-sm bg-[#080807]/45 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#d4a24c]" />
              <span>Or call {SITE.phoneDisplay}</span>
            </TrackedAnchor>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 font-mono text-[11px] uppercase tracking-[0.18em] text-white/75">
            <span>Priority runway access</span>
            <span className="text-[#d4a24c]">·</span>
            <span>Competitive Fuel Pricing</span>
            <span className="text-[#d4a24c]">·</span>
            <span>Full Service</span>
          </div>
        </div>
      </div>

      {/* Video pause/play control */}
      {hydrated && !prefersReduced && (
        <button
          type="button"
          onClick={toggleVideo}
          aria-pressed={isPlaying}
          className="hidden sm:inline-flex items-center gap-2 absolute right-10 lg:right-16 bottom-8 z-20 font-mono text-[10px] uppercase tracking-[0.22em] text-white/90 hover:text-[#f2c977] bg-[#080807]/85 border border-white/25 px-3.5 py-2 rounded-sm backdrop-blur-md transition-colors cursor-pointer"
        >
          {isPlaying ? (
            <>
              <Pause className="w-3 h-3 text-[#d4a24c]" />
              <span>Pause video</span>
            </>
          ) : (
            <>
              <Play className="w-3 h-3 text-[#d4a24c]" />
              <span>Play video</span>
            </>
          )}
        </button>
      )}

      {/* Scroll cue */}
      <a
        href="#experience"
        className="absolute left-1/2 -translate-x-1/2 bottom-7 z-20 flex flex-col items-center gap-2 text-white/75 hover:text-[#f2c977] transition-colors"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em]">
          Scroll to begin
        </span>
        <motion.span
          animate={hydrated && !prefersReduced ? { y: [0, 7, 0] } : undefined}
          transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
          className="text-[#d4a24c]"
        >
          <JetIcon className="w-3.5 h-3.5" rotation={180} />
        </motion.span>
      </a>
    </section>
  );
}
