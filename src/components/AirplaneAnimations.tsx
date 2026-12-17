"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";

const emptySubscribe = () => () => { };

/**
 * Hydration-safe client mount check (always false during SSR & initial hydration, true after mount).
 */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

interface JetIconProps {
  className?: string;
  rotation?: number;
}

/**
 * Sleek swept-wing private jet silhouette oriented nose-up (0 deg = North).
 */
export function JetIcon({ className = "w-4 h-4", rotation = 0 }: JetIconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
      style={{ transform: `rotate(${rotation}deg)` }}
    >
      <path d="M12 1.6c.58 0 .98.58.98 1.5v4.95l7.42 5c.44.3.68.72.68 1.16 0 .44-.36.74-.82.61L12.98 12.6v4.9l2.58 1.82c.24.18.36.44.36.72 0 .35-.28.58-.64.5L12 19.7l-3.28.84c-.36.08-.64-.15-.64-.5 0-.28.12-.54.36-.72l2.58-1.82V12.6l-7.28 2.22c-.46.13-.82-.17-.82-.61 0-.44.24-.86.68-1.16l7.42-5V3.1c0-.92.4-1.5.98-1.5Z" />
    </svg>
  );
}

/**
 * Top flight-path scroll progress bar with an animated gold jet (hydration-safe).
 */
export function FlightProgressBar() {
  const hydrated = useHydrated();
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });
  const widthPct = useTransform(smoothProgress, [0, 1], ["0%", "100%"]);
  const jetLeft = useTransform(smoothProgress, [0, 1], ["1%", "98.8%"]);

  return (
    <div
      className="fixed top-0 left-0 right-0 h-[2px] z-50 bg-white/10 pointer-events-none"
      aria-hidden="true"
    >
      <motion.div
        className="h-full bg-gradient-to-r from-[#d4a24c]/40 via-[#d4a24c] to-[#f2c977]"
        style={{ width: hydrated ? widthPct : "0%" }}
      />
      {hydrated && (
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 text-[#f2c977] drop-shadow-[0_0_8px_rgba(212,162,76,0.95)]"
          style={{ left: jetLeft }}
        >
          <JetIcon className="w-3.5 h-3.5" rotation={90} />
        </motion.div>
      )}
    </div>
  );
}

/**
 * Vertical right-edge Airplane Scrollbar Rail:
 * The gold airplane tracks scroll position, shows live altitude, and rotates nose-up/down on scroll.
 */
export function AirplaneScrollbar() {
  const hydrated = useHydrated();
  const { scrollYProgress, scrollY } = useScroll();
  const smooth = useSpring(scrollYProgress, {
    stiffness: 200,
    damping: 30,
    restDelta: 0.001,
  });
  const topPct = useTransform(smooth, [0, 1], ["2%", "96%"]);
  const [goingUp, setGoingUp] = useState(false);
  const [flightLevel, setFlightLevel] = useState(450);

  useMotionValueEvent(scrollY, "change", (latest) => {
    const prev = scrollY.getPrevious() ?? latest;
    if (latest < prev - 1) setGoingUp(true);
    else if (latest > prev + 1) setGoingUp(false);
  });

  useMotionValueEvent(scrollYProgress, "change", (p) => {
    setFlightLevel(Math.max(0, Math.round((1 - p) * 450)));
  });

  if (!hydrated) return null;

  return (
    <div
      className="hidden md:flex fixed right-3.5 top-28 bottom-28 z-30 flex-col items-center pointer-events-none select-none"
      aria-hidden="true"
    >
      <span className="font-mono text-[8px] tracking-widest text-[#d4a24c]/85 mb-2">
        FL{String(flightLevel).padStart(3, "0")}
      </span>
      <div className="relative flex-1 w-px bg-gradient-to-b from-[#d4a24c]/45 via-white/15 to-[#d4a24c]/45">
        <motion.div
          className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 text-[#d4a24c] drop-shadow-[0_0_10px_rgba(212,162,76,0.9)]"
          style={{ top: topPct }}
        >
          <div className="relative flex items-center justify-center">
            <span className="jet-strobe absolute w-5 h-5 rounded-full bg-[#d4a24c]/25" />
            <JetIcon
              className="w-4 h-4 relative z-10 transition-transform duration-300"
              rotation={goingUp ? 0 : 180}
            />
          </div>
        </motion.div>
      </div>
      <span className="font-mono text-[8px] tracking-widest text-[#d4a24c]/75 mt-2">
        KDVT
      </span>
    </div>
  );
}

/**
 * Floating Scroll-Up Airplane Button to fly cleanly back to the top.
 */
export function ScrollToTopJet() {
  const hydrated = useHydrated();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 420);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!hydrated) return null;

  const scrollUp = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.button
          type="button"
          onClick={scrollUp}
          aria-label="Fly back to top"
          initial={{ opacity: 0, y: 20, scale: 0.85 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.85 }}
          whileHover={{ y: -3 }}
          transition={{ duration: 0.25 }}
          className="fixed right-6 bottom-6 z-40 group flex items-center gap-2.5 bg-[#0e0d0b]/90 hover:bg-[#d4a24c] text-[#d4a24c] hover:text-[#080807] border border-[#d4a24c]/55 px-3.5 py-3 rounded-full shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-md cursor-pointer transition-colors"
        >
          <JetIcon className="w-4 h-4 transition-transform duration-300 group-hover:-translate-y-0.5" />
          <span className="hidden sm:inline font-mono text-[10px] uppercase tracking-[0.22em]">
            Climb
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/**
 * Hero GIF-like Animated Flying Private Jet with glowing contrail, pulsing strobes, and banking flight path.
 */
export function HeroFlightPath({ className = "" }: { className?: string }) {
  const hydrated = useHydrated();
  if (!hydrated) return null;

  return (
    <div
      className={`pointer-events-none select-none overflow-hidden ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 1400 320"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-full"
      >
        <defs>
          <linearGradient id="goldContrailA" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#d4a24c" stopOpacity="0" />
            <stop offset="45%" stopColor="#d4a24c" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id="whiteContrailB" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0" />
            <stop offset="55%" stopColor="#f2c977" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        {/* Subtle dotted airway chart route */}
        <path
          d="M -60 270 Q 480 180 1460 36"
          stroke="rgba(212,162,76,0.18)"
          strokeWidth="1"
          strokeDasharray="4 7"
        />

        {/* Animated drawing contrail */}
        <motion.path
          d="M -60 270 Q 480 180 1460 36"
          stroke="url(#goldContrailA)"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.95, 0] }}
          transition={{
            duration: 6.5,
            repeat: Infinity,
            repeatDelay: 1.2,
            ease: "easeInOut",
          }}
        />

        <motion.path
          d="M 1460 90 Q 720 150 -60 215"
          stroke="url(#whiteContrailB)"
          strokeWidth="1.2"
          strokeLinecap="round"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.65, 0] }}
          transition={{
            duration: 9,
            delay: 2.5,
            repeat: Infinity,
            repeatDelay: 2,
            ease: "easeInOut",
          }}
        />
      </svg>

      {/* Primary Hero Animated Private Jet (GPU-composited flight loop with strobe & engine glow) */}
      <motion.div
        className="absolute left-0 top-0 will-change-transform"
        initial={{ x: "-4vw", y: 242, opacity: 0 }}
        animate={{
          x: ["-4vw", "26vw", "58vw", "104vw"],
          y: [242, 167, 98, 32],
          opacity: [0, 1, 1, 0],
          scale: [0.85, 1.05, 1.15, 0.9],
          rotate: [78, 76, 74, 72],
        }}
        transition={{
          duration: 6.5,
          repeat: Infinity,
          repeatDelay: 1.2,
          ease: "easeInOut",
        }}
      >
        <div className="relative flex items-center justify-center">
          {/* Glowing contrail aura */}
          <span className="absolute -left-5 top-1/2 -translate-y-1/2 w-8 h-1.5 rounded-full bg-gradient-to-r from-transparent to-[#f2c977]/80 blur-[2px]" />
          {/* Wingtip strobe pulse */}
          <span className="jet-strobe absolute w-7 h-7 rounded-full bg-[#f2c977]/35 blur-[2px]" />
          <JetIcon className="w-7 h-7 text-[#f2c977] drop-shadow-[0_0_16px_rgba(242,201,119,1)] relative z-10" />
        </div>
      </motion.div>

      {/* Secondary high-altitude crossing jet */}
      <motion.div
        className="absolute left-0 top-0 text-white/80 drop-shadow-[0_0_10px_rgba(255,255,255,0.7)] will-change-transform"
        initial={{ x: "104vw", y: 80, opacity: 0 }}
        animate={{
          x: ["104vw", "48vw", "-5vw"],
          y: [80, 135, 193],
          opacity: [0, 0.85, 0.85, 0],
        }}
        transition={{
          duration: 9,
          delay: 2.5,
          repeat: Infinity,
          repeatDelay: 2,
          ease: "easeInOut",
        }}
      >
        <JetIcon className="w-4 h-4" rotation={-102} />
      </motion.div>
    </div>
  );
}

/**
 * Reusable ambient flying jets with contrails for non-hero sections & subpages.
 */
export function SectionFlybyJets({
  variant = "ascend",
}: {
  variant?: "ascend" | "cross" | "approach";
}) {
  const hydrated = useHydrated();
  if (!hydrated) return null;

  const isAscend = variant === "ascend";
  const isCross = variant === "cross";

  return (
    <div
      className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[1]"
      aria-hidden="true"
    >
      {/* Subtle contrail SVG */}
      <svg
        viewBox="0 0 1400 400"
        fill="none"
        preserveAspectRatio="none"
        className="w-full h-full opacity-55"
      >
        <motion.path
          d={
            isAscend
              ? "M -60 320 Q 520 200 1460 55"
              : isCross
                ? "M 1460 110 Q 760 190 -60 280"
                : "M -60 120 Q 640 230 1460 175"
          }
          stroke="rgba(212,162,76,0.22)"
          strokeWidth="1.2"
          strokeDasharray="5 8"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: [0, 1, 1], opacity: [0, 0.8, 0] }}
          transition={{
            duration: 10,
            repeat: Infinity,
            repeatDelay: 2.5,
            ease: "easeInOut",
          }}
        />
      </svg>

      {/* Primary Gold Jet */}
      <motion.div
        className="absolute left-0 will-change-transform"
        style={{ top: isAscend ? "78%" : isCross ? "26%" : "30%" }}
        initial={{
          x: isCross ? "104vw" : "-4vw",
          y: 0,
          opacity: 0,
        }}
        animate={{
          x: isCross ? ["104vw", "-5vw"] : ["-4vw", "105vw"],
          y: isAscend
            ? [0, -140, -280]
            : isCross
              ? [0, 90, 180]
              : [0, 100, 50],
          opacity: [0, 0.9, 0.9, 0],
        }}
        transition={{
          duration: 10,
          repeat: Infinity,
          repeatDelay: 2.5,
          ease: "easeInOut",
        }}
      >
        <div className="relative flex items-center justify-center">
          <span className="jet-strobe absolute w-6 h-6 rounded-full bg-[#f2c977]/25 blur-[2px]" />
          <JetIcon
            className="w-5 h-5 text-[#f2c977]/80 drop-shadow-[0_0_12px_rgba(212,162,76,0.9)]"
            rotation={isAscend ? 74 : isCross ? -104 : 94}
          />
        </div>
      </motion.div>

      {/* Secondary High-Altitude White Jet */}
      <motion.div
        className="absolute left-0 text-white/55 drop-shadow-[0_0_8px_rgba(255,255,255,0.55)] will-change-transform"
        style={{ top: isAscend ? "22%" : "72%" }}
        initial={{
          x: isCross ? "-4vw" : "104vw",
          y: 0,
          opacity: 0,
        }}
        animate={{
          x: isCross ? ["-4vw", "105vw"] : ["104vw", "-5vw"],
          y: isAscend ? [0, 55] : [0, -90],
          opacity: [0, 0.7, 0.7, 0],
        }}
        transition={{
          duration: 13,
          delay: 3.2,
          repeat: Infinity,
          repeatDelay: 3,
          ease: "linear",
        }}
      >
        <JetIcon
          className="w-3.5 h-3.5"
          rotation={isCross ? 84 : -82}
        />
      </motion.div>
    </div>
  );
}

/**
 * Scroll-reactive section divider that flies a jet across when scrolling down or up.
 */
export function SectionFlightDivider({ label }: { label?: string }) {
  const hydrated = useHydrated();

  return (
    <div
      className="relative w-full px-6 sm:px-10 lg:px-16 xl:px-24 py-5 flex items-center gap-5 overflow-hidden bg-[#080807]"
      aria-hidden="true"
    >
      <div className="relative flex-1 h-px bg-gradient-to-r from-transparent via-[#d4a24c]/45 to-[#d4a24c]/20">
        {hydrated && (
          <motion.div
            className="absolute -top-[7px] text-[#f2c977]"
            initial={{ left: "0%", opacity: 0 }}
            whileInView={{ left: "100%", opacity: [0, 1, 1, 0] }}
            viewport={{ once: false, amount: 0.5 }}
            transition={{ duration: 1.9, ease: "easeOut" }}
          >
            <JetIcon className="w-3.5 h-3.5" rotation={90} />
          </motion.div>
        )}
      </div>
      {label && (
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-[#d4a24c]/85 shrink-0">
          {label}
        </span>
      )}
      <div className="flex-1 h-px bg-gradient-to-l from-transparent via-[#d4a24c]/45 to-[#d4a24c]/20" />
    </div>
  );
}

/**
 * Continuous Scroll-Up & Scroll-Down Fade-In / Fade-Out Wrapper:
 * Smoothly fades in, scales up, and glides into place as you scroll down OR back up,
 * and gracefully fades out as it leaves the viewport in either direction.
 */
export function ScrollReveal({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 0.96", "end 0.06"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    mass: 0.4,
  });

  const opacity = useTransform(smooth, [0, 0.12, 0.88, 1], [0, 1, 1, 0]);
  const y = useTransform(smooth, [0, 0.15, 0.85, 1], [42, 0, 0, -34]);
  const scale = useTransform(smooth, [0, 0.15, 0.85, 1], [0.97, 1, 1, 0.98]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={hydrated && !prefersReduced ? { opacity, y, scale } : undefined}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Continuous scroll-linked parallax wrapper that responds smoothly in real time
 * as the user scrolls both up and down.
 */
export function ScrollParallax({
  children,
  offset = 32,
  className = "",
  innerClassName = "w-full",
}: {
  children: React.ReactNode;
  offset?: number;
  className?: string;
  innerClassName?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });
  const y = useTransform(scrollYProgress, [0, 1], [offset, -offset]);

  return (
    <div ref={ref} className={className}>
      <motion.div
        style={hydrated && !prefersReduced ? { y } : undefined}
        className={innerClassName}
      >
        {children}
      </motion.div>
    </div>
  );
}
