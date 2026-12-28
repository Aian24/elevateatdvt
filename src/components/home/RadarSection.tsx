"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Crosshair, Pause, Play, Tag } from "lucide-react";
import { MEMBER_CITIES, SITE, type MemberCity } from "@/data/site";
import {
  JetIcon,
  ScrollParallax,
  ScrollReveal,
  useHydrated,
} from "@/components/AirplaneAnimations";
import { trackGaEvent } from "@/lib/analytics";

interface Aircraft {
  id: string;
  callsign: string;
  type: string;
  altFt: number | null;
  onGround: boolean;
  gs: number | null;
  track: number;
  dist: number;
  bearing: number;
  lat: number;
  lon: number;
}

const RADAR_RANGE_NM = 30;
const DVT = { lat: SITE.airportCoords.lat, lon: SITE.airportCoords.lon };

function haversineNm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 3440.065;
  const toR = Math.PI / 180;
  const dLat = (lat2 - lat1) * toR;
  const dLon = (lon2 - lon1) * toR;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * toR) * Math.cos(lat2 * toR) * Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function bearingDeg(lat1: number, lon1: number, lat2: number, lon2: number) {
  const toR = Math.PI / 180;
  const y = Math.sin((lon2 - lon1) * toR) * Math.cos(lat2 * toR);
  const x =
    Math.cos(lat1 * toR) * Math.sin(lat2 * toR) -
    Math.sin(lat1 * toR) *
    Math.cos(lat2 * toR) *
    Math.cos((lon2 - lon1) * toR);
  return ((Math.atan2(y, x) * 180) / Math.PI + 360) % 360;
}

function projLatLon(bearing: number, distNm: number) {
  const R = 3440.065;
  const d = distNm / R;
  const br = (bearing * Math.PI) / 180;
  const lat1 = (DVT.lat * Math.PI) / 180;
  const lon1 = (DVT.lon * Math.PI) / 180;
  const lat2 = Math.asin(
    Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(br)
  );
  const lon2 =
    lon1 +
    Math.atan2(
      Math.sin(br) * Math.sin(d) * Math.cos(lat1),
      Math.cos(d) - Math.sin(lat1) * Math.sin(lat2)
    );
  return { lat: (lat2 * 180) / Math.PI, lon: (lon2 * 180) / Math.PI };
}

function createDemoTraffic(range: number): Aircraft[] {
  const seeds = [
    { callsign: "N510QS", type: "GLF6", bearing: 28, dist: 19.5, alt: 24000, gs: 340 },
    { callsign: "N872EL", type: "CL35", bearing: 82, dist: 14.2, alt: 9000, gs: 255 },
    { callsign: "EJA421", type: "C68A", bearing: 134, dist: 23.0, alt: 14000, gs: 290 },
    { callsign: "N44WT", type: "E55P", bearing: 192, dist: 16.4, alt: 19000, gs: 315 },
    { callsign: "LXJ556", type: "GL7T", bearing: 244, dist: 22.8, alt: 29000, gs: 380 },
    { callsign: "N199PA", type: "PC24", bearing: 296, dist: 13.5, alt: 11500, gs: 265 },
    { callsign: "GAJ72", type: "C25C", bearing: 338, dist: 25.1, alt: 32000, gs: 410 },
    { callsign: "N628DV", type: "F2TH", bearing: 315, dist: 4.8, alt: 0, gs: 15, ground: true },
  ];

  return seeds.map((s) => {
    const dist = Math.min(s.dist, range * 0.9);
    const p = projLatLon(s.bearing, dist);
    return {
      id: `demo-${s.callsign}`,
      callsign: s.callsign,
      type: s.type,
      altFt: s.alt,
      onGround: Boolean(s.ground),
      gs: s.gs,
      track: (s.bearing + 115) % 360,
      dist,
      bearing: s.bearing,
      lat: p.lat,
      lon: p.lon,
    };
  });
}

function fmtAltFull(a: Aircraft) {
  if (a.onGround) return "GND";
  if (a.altFt == null) return "—";
  return (Math.round(a.altFt / 25) * 25).toLocaleString();
}

function fmtAltShort(a: Aircraft) {
  if (a.onGround) return "GND";
  if (a.altFt == null) return "";
  return a.altFt >= 1000
    ? `${(a.altFt / 1000).toFixed(a.altFt < 9950 ? 1 : 0)}k`
    : String(Math.round(a.altFt));
}

export function RadarSection() {
  const hydrated = useHydrated();
  const osReduced = useReducedMotion();
  const prefersReduced = hydrated && Boolean(osReduced);
  const scopeRef = useRef<HTMLDivElement | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);
  const sweepRef = useRef<HTMLDivElement | null>(null);
  const [videoInView, setVideoInView] = useState(false);
  const sweepDegRef = useRef<number>(0);
  const [aircraft, setAircraft] = useState<Aircraft[]>([]);
  const [source, setSource] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeCity, setActiveCity] = useState<MemberCity | null>(
    MEMBER_CITIES[0]
  );
  const [sweepActive, setSweepActive] = useState(true);
  const [showLabels, setShowLabels] = useState(true);
  const [cursorTelemetry, setCursorTelemetry] = useState<{
    bearing: number;
    distNm: number;
  } | null>(null);
  const [secondsAgo, setSecondsAgo] = useState<number>(0);

  const modeRef = useRef<"init" | "live" | "demo">("init");
  const liveRef = useRef<Aircraft[]>([]);
  const demoRef = useRef<Aircraft[]>([]);
  const lastUpdateRef = useRef<number>(0);

  const handleSelectAircraft = useCallback(
    (id: string, callsign: string, type: string) => {
      setSelectedId((prev) => {
        const next = prev === id ? null : id;
        if (next) {
          trackGaEvent("radar_target_select", {
            callsign,
            aircraft_type: type,
          });
        }
        return next;
      });
    },
    []
  );

  const fetchFeed = useCallback(async () => {
    const proxyEndpoints = ["/api/radar/", "/radar.php"];

    for (const url of proxyEndpoints) {
      try {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 7500);
        const res = await fetch(url, {
          cache: "no-store",
          signal: ctrl.signal,
        });
        clearTimeout(timer);
        if (!res.ok) continue;
        const json = (await res.json()) as {
          ok?: boolean;
          source?: string | null;
          aircraft?: Aircraft[];
        };
        if (!json.ok || !Array.isArray(json.aircraft)) continue;

        // Filter out distant ground-parked traffic (e.g., Sky Harbor) so only flying aircraft + KDVT ground appear
        const filtered = json.aircraft.filter(
          (a) => !(a.onGround && a.dist > 2.5)
        );
        modeRef.current = "live";
        liveRef.current = filtered;
        lastUpdateRef.current = Date.now();
        setSecondsAgo(0);
        setSource(json.source || "ADS-B Live");
        setAircraft(filtered);
        return;
      } catch {
        // try next endpoint
      }
    }

    if (modeRef.current !== "demo" || demoRef.current.length === 0) {
      modeRef.current = "demo";
      demoRef.current = createDemoTraffic(RADAR_RANGE_NM);
    }
    lastUpdateRef.current = Date.now();
    setSecondsAgo(0);
    setSource("DEMO");
    setAircraft([...demoRef.current]);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVideoInView(true);
          io.disconnect();
        }
      },
      { rootMargin: "250px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!sweepActive) return;
    let rafId = 0;
    let lastTs = performance.now();

    const frame = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      // Full 360deg rotation every 4.5 seconds (80 deg/sec) with zero React re-renders
      sweepDegRef.current = (sweepDegRef.current + dt * 80) % 360;
      if (sweepRef.current) {
        sweepRef.current.style.transform = `rotate(${sweepDegRef.current.toFixed(2)}deg)`;
      }
      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [sweepActive]);

  useEffect(() => {
    let cancelled = false;
    const runFetch = () => {
      if (!cancelled) void fetchFeed();
    };
    const initTimer = setTimeout(runFetch, 0);
    const poll = setInterval(runFetch, 10000);

    // 1Hz smooth dead-reckoning for BOTH live & demo airborne traffic (zero-flicker GPU CSS transitions)
    const stepMotion = setInterval(() => {
      if (cancelled || !sweepActive) return;

      const advanceList = (list: Aircraft[], wrapOnEdge: boolean) =>
        list.map((a) => {
          if (a.onGround || !a.gs || a.gs < 15) return a;
          const distM = a.gs * 0.514444 * 1.0;
          const nextLat =
            a.lat + (distM * Math.cos((a.track * Math.PI) / 180)) / 111320;
          const nextLon =
            a.lon +
            (distM * Math.sin((a.track * Math.PI) / 180)) /
            (111320 * Math.cos((a.lat * Math.PI) / 180));
          let dist = haversineNm(DVT.lat, DVT.lon, nextLat, nextLon);
          let bearing = bearingDeg(DVT.lat, DVT.lon, nextLat, nextLon);
          let lat = nextLat;
          let lon = nextLon;
          let track = a.track;
          if (wrapOnEdge && dist > RADAR_RANGE_NM * 0.94) {
            bearing = (bearing + 145) % 360;
            const p = projLatLon(bearing, RADAR_RANGE_NM * 0.85);
            lat = p.lat;
            lon = p.lon;
            dist = RADAR_RANGE_NM * 0.85;
            track = (bearing + 170) % 360;
          }
          return { ...a, lat, lon, dist, bearing, track };
        });

      if (modeRef.current === "live" && liveRef.current.length > 0) {
        liveRef.current = advanceList(liveRef.current, false);
        setAircraft([...liveRef.current]);
      } else if (modeRef.current === "demo" && demoRef.current.length > 0) {
        demoRef.current = advanceList(demoRef.current, true);
        setAircraft([...demoRef.current]);
      }
    }, 1000);

    const clock = setInterval(() => {
      if (cancelled || !lastUpdateRef.current) return;
      setSecondsAgo(
        Math.max(0, Math.round((Date.now() - lastUpdateRef.current) / 1000))
      );
    }, 1000);

    return () => {
      cancelled = true;
      clearTimeout(initTimer);
      clearInterval(poll);
      clearInterval(stepMotion);
      clearInterval(clock);
    };
  }, [fetchFeed, sweepActive]);

  const sortedFlights = useMemo(
    () => [...aircraft].sort((a, b) => a.dist - b.dist),
    [aircraft]
  );

  const lockedAircraft = useMemo(
    () => sortedFlights.find((f) => f.id === selectedId) || null,
    [sortedFlights, selectedId]
  );

  const blips = useMemo(() => {
    const R = 47;
    // Keep interactive blip buttons separated by >= 12% scope distance (~39px+ on mobile)
    // so neighboring WCAG 2.2 24x24px touch targets never overlap or obscure each other.
    const MIN_INTERACTIVE_DIST_PCT = 12;
    const raw = sortedFlights
      .filter((a) => a.dist <= RADAR_RANGE_NM)
      .slice(0, 40)
      .map((a, idx) => {
        const r = (Math.min(a.dist, RADAR_RANGE_NM) / RADAR_RANGE_NM) * R;
        const ang = (a.bearing * Math.PI) / 180;
        const x = 50 + r * Math.sin(ang);
        const y = 50 - r * Math.cos(ang);
        return {
          ...a,
          x,
          y,
          showLabel: showLabels && !a.onGround && a.dist > 3 && idx < 6,
        };
      });

    const placed: Array<{ x: number; y: number }> = [];
    const interactiveIds = new Set<string>();
    const ordered = [...raw].sort((a, b) => {
      if (a.id === selectedId) return -1;
      if (b.id === selectedId) return 1;
      return 0;
    });

    for (const item of ordered) {
      const tooClose = placed.some(
        (p) => Math.hypot(item.x - p.x, item.y - p.y) < MIN_INTERACTIVE_DIST_PCT
      );
      if (!tooClose) {
        placed.push({ x: item.x, y: item.y });
        interactiveIds.add(item.id);
      }
    }

    return raw.map((item) => ({
      ...item,
      interactive: interactiveIds.has(item.id),
    }));
  }, [sortedFlights, showLabels, selectedId]);

  const cityVector = useMemo(() => {
    if (!activeCity) return null;
    const rad = (activeCity.bearingDeg * Math.PI) / 180;
    const endX = 50 + 46 * Math.sin(rad);
    const endY = 50 - 46 * Math.cos(rad);
    return {
      endX,
      endY,
      angle: activeCity.bearingDeg,
    };
  }, [activeCity]);

  const handleScopeMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scopeRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = e.clientX - cx;
    const dy = cy - e.clientY;
    const radius = rect.width / 2;
    const distPx = Math.hypot(dx, dy);
    if (distPx > radius) {
      setCursorTelemetry(null);
      return;
    }
    const bearing = ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
    const distNm = (distPx / radius) * RADAR_RANGE_NM;
    setCursorTelemetry({
      bearing: Math.round(bearing),
      distNm: Number(distNm.toFixed(1)),
    });
  };

  const isDemo = source === "DEMO";
  const liveLabel =
    source == null ? "CONNECTING" : isDemo ? "LIVE SIMULATION" : "LIVE ADS-B";

  return (
    <section
      ref={sectionRef}
      id="radar"
      aria-label="Live Airspace"
      className="relative min-h-screen overflow-hidden bg-[#080807] py-20 sm:py-28 flex items-center"
    >
      {/* Ambient motion video + aerial backdrop (deferred until section enters viewport) */}
      {hydrated && !prefersReduced && videoInView && (
        <video
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover opacity-15 scale-105"
        >
          <source src="/assets/video/elevate-hangar-hero.mp4" type="video/mp4" />
        </video>
      )}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-8 w-3/5 h-3/4 opacity-20 overflow-hidden"
        style={{
          maskImage: "radial-gradient(62% 62% at 62% 40%, #000, transparent 74%)",
          WebkitMaskImage:
            "radial-gradient(62% 62% at 62% 40%, #000, transparent 74%)",
        }}
      >
        <Image
          src="/assets/jet-aerial.webp"
          alt=""
          fill
          sizes="(max-width: 1280px) 60vw, 768px"
          className="object-cover object-center"
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#080807] via-[#080807]/75 to-[#080807]" />

      {/* Animated ambient aircraft flybys across the airspace */}
      {hydrated && !prefersReduced && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden z-[1]"
        >
          <motion.div
            className="absolute left-0 top-[16%] text-[#f2c977]/65 drop-shadow-[0_0_12px_rgba(212,162,76,0.9)] will-change-transform"
            initial={{ x: "-5vw", y: 0, opacity: 0 }}
            animate={{
              x: "105vw",
              y: [0, -56],
              opacity: [0, 0.9, 0.9, 0],
            }}
            transition={{ duration: 11, repeat: Infinity, ease: "linear" }}
          >
            <JetIcon className="w-5 h-5" rotation={84} />
          </motion.div>

          <motion.div
            className="absolute left-0 bottom-[20%] text-white/55 drop-shadow-[0_0_8px_rgba(255,255,255,0.5)] will-change-transform"
            initial={{ x: "104vw", y: 0, opacity: 0 }}
            animate={{
              x: "-6vw",
              y: [0, -90],
              opacity: [0, 0.8, 0.8, 0],
            }}
            transition={{
              duration: 14,
              delay: 2.5,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <JetIcon className="w-4 h-4" rotation={-78} />
          </motion.div>
        </div>
      )}

      {/* Wide Content Container */}
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24 grid grid-cols-1 xl:grid-cols-12 gap-12 items-center">
        {/* Left: Copy + Live Flight Operations Board + Member Routes */}
        <ScrollReveal className="xl:col-span-6 space-y-7">
          <div>
            {/* Clean label with NO dot icon or middle dots */}
            <div className="mb-5">
              <span className="inline-block font-mono text-[11px] uppercase tracking-[0.28em] text-[#d4a24c] border border-[#d4a24c]/40 bg-[#11100d] px-3.5 py-1.5 rounded-sm">
                {liveLabel} — KDVT {RADAR_RANGE_NM} NM
              </span>
            </div>

            <h2 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.03] text-white">
              One private base.{" "}
              <span className="italic text-[#d4a24c]">Every</span> horizon.
            </h2>
            <p className="mt-5 text-sm sm:text-base font-light leading-relaxed text-white/75 max-w-xl">
              Live traffic over the Valley, straight off the live feed. From a
              single hangar at Deer Valley, the West is minutes away — staged,
              fueled, and wheels-up whenever you are.
            </p>
          </div>

          {/* Interactive Locked Target Telemetry HUD */}
          <AnimatePresence>
            {lockedAircraft && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                className="p-4 rounded-sm border border-[#d4a24c]/60 bg-[#16130d] flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <Crosshair className="w-4 h-4 text-[#d4a24c]" />
                  <div>
                    <div className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#d4a24c]">
                      Target Locked — {lockedAircraft.type}
                    </div>
                    <div className="font-mono text-base font-semibold text-white">
                      {lockedAircraft.callsign}
                    </div>
                  </div>
                </div>
                <div className="flex flex-wrap gap-5 font-mono text-xs text-white/85">
                  <div>
                    <span className="text-white/70 mr-1.5">ALT</span>
                    {fmtAltFull(lockedAircraft)}
                  </div>
                  <div>
                    <span className="text-white/70 mr-1.5">GS</span>
                    {lockedAircraft.gs != null
                      ? `${Math.round(lockedAircraft.gs)} KT`
                      : "—"}
                  </div>
                  <div>
                    <span className="text-white/70 mr-1.5">HDG</span>
                    {Math.round(lockedAircraft.track)}°
                  </div>
                  <div>
                    <span className="text-white/70 mr-1.5">DIST</span>
                    {lockedAircraft.dist.toFixed(1)} NM
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Live Flight Board */}
          <div className="border border-white/15 rounded-sm bg-[#0f0e0c]/90 backdrop-blur-md overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10 bg-[#d4a24c]/10">
              <span className="font-mono text-[10px] font-medium uppercase tracking-[0.26em] text-white">
                Live Traffic — Click row to track
              </span>
              <span className="font-mono text-[11px] text-[#f2c977]">
                {aircraft.length} in range
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2 px-4 py-2 border-b border-white/10 font-mono text-[9px] uppercase tracking-[0.18em] text-white/70">
              <span>Callsign</span>
              <span>Type</span>
              <span>Alt</span>
              <span>GS</span>
              <span className="text-right">Dist</span>
            </div>

            <div className="min-h-[192px] divide-y divide-white/5">
              {sortedFlights.length === 0 ? (
                <div className="py-12 text-center font-mono text-xs tracking-wider text-white/70">
                  {source == null
                    ? "Acquiring ADS-B returns…"
                    : `No traffic within ${RADAR_RANGE_NM} nm`}
                </div>
              ) : (
                sortedFlights.slice(0, 6).map((f) => {
                  const isHighlighted = selectedId === f.id;
                  return (
                    <button
                      key={f.id}
                      type="button"
                      onMouseEnter={() => setSelectedId(f.id)}
                      onClick={() =>
                        handleSelectAircraft(f.id, f.callsign, f.type)
                      }
                      className={`w-full grid grid-cols-5 gap-2 px-4 py-2.5 text-left font-mono text-xs items-center transition-colors cursor-pointer ${isHighlighted
                        ? "bg-[#d4a24c]/20"
                        : "hover:bg-white/[0.04]"
                        }`}
                    >
                      <span className="text-[#f2c977] font-semibold truncate">
                        {f.callsign}
                      </span>
                      <span className="text-white/70 truncate">{f.type}</span>
                      <span className="text-white/90">{fmtAltFull(f)}</span>
                      <span className="text-white/70">
                        {f.gs != null ? Math.round(f.gs) : "—"}
                      </span>
                      <span className="text-white/90 text-right">
                        {f.dist.toFixed(1)}
                      </span>
                    </button>
                  );
                })
              )}
            </div>

            <div className="flex items-center justify-between px-4 py-2.5 border-t border-white/10 font-mono text-[10px] tracking-[0.12em] text-white/70">
              <span>
                SOURCE:{" "}
                {source == null
                  ? "connecting…"
                  : isDemo
                    ? "animated telemetry (live fallback)"
                    : source}
              </span>
              <span>
                Updated {secondsAgo < 2 ? "just now" : `${secondsAgo}s ago`}
              </span>
            </div>
          </div>

          {/* Interactive Member Destinations */}
          <div>
            <div className="font-mono text-[10px] uppercase tracking-[0.26em] text-white/72 mb-3">
              Where members go{" "}
              <span className="text-[#d4a24c]">
                {activeCity
                  ? `— Vector ${activeCity.name} (${activeCity.distanceLabel})`
                  : "— Select a destination"}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {MEMBER_CITIES.map((city) => {
                const isActive = activeCity?.name === city.name;
                return (
                  <button
                    key={city.name}
                    type="button"
                    onClick={() =>
                      setActiveCity((prev) => {
                        const next = prev?.name === city.name ? null : city;
                        if (next) {
                          trackGaEvent("radar_destination_select", {
                            destination: city.name,
                            airport: city.distanceLabel,
                          });
                        }
                        return next;
                      })
                    }
                    className={`text-xs font-normal px-3.5 py-1.5 rounded-full border transition-all cursor-pointer ${isActive
                      ? "border-[#d4a24c] bg-[#d4a24c] text-[#080807] font-medium"
                      : "border-white/15 text-white/75 hover:border-[#d4a24c]/60 hover:text-[#f2c977]"
                      }`}
                  >
                    {city.name}
                  </button>
                );
              })}
            </div>
          </div>
        </ScrollReveal>

        {/* Right: Active Working Black & Gold Radar Scope */}
        <ScrollParallax
          offset={24}
          className="xl:col-span-6 w-full"
          innerClassName="w-full flex flex-col items-center gap-6"
        >
          {/* Interactive Controls Bar (fixed slot prevents resize/jump on hover) */}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setSweepActive((v) => !v)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-sm border border-[#d4a24c]/45 bg-[#11100d] hover:border-[#d4a24c] font-mono text-[10px] uppercase tracking-[0.2em] text-white cursor-pointer transition-colors"
            >
              {sweepActive ? (
                <>
                  <Pause className="w-3 h-3 text-[#d4a24c]" />
                  <span>Pause radar</span>
                </>
              ) : (
                <>
                  <Play className="w-3 h-3 text-[#d4a24c]" />
                  <span>Resume radar</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setShowLabels((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-sm border font-mono text-[10px] uppercase tracking-[0.2em] cursor-pointer transition-colors ${showLabels
                ? "border-[#d4a24c]/70 bg-[#d4a24c]/15 text-[#f2c977]"
                : "border-white/20 bg-[#11100d] text-white/75"
                }`}
            >
              <Tag className="w-3 h-3" />
              <span>Callsigns</span>
            </button>

            <span className="w-[168px] text-center font-mono text-[10px] tracking-[0.16em] text-[#f2c977] border border-[#d4a24c]/35 bg-[#0e0d0b] px-3 py-2 rounded-sm">
              {cursorTelemetry
                ? `HDG ${String(cursorTelemetry.bearing).padStart(3, "0")}° / ${cursorTelemetry.distNm.toFixed(1)} NM`
                : "HDG ---° / --.- NM"}
            </span>
          </div>

          <div
            ref={scopeRef}
            onMouseMove={handleScopeMove}
            onMouseLeave={() => setCursorTelemetry(null)}
            className="relative w-full max-w-[540px] aspect-square cursor-crosshair shrink-0"
          >
            {/* Pure Black & Gold Radar Disc */}
            <div
              className="absolute inset-0 rounded-full border border-[#d4a24c]/40 overflow-hidden shadow-[0_30px_110px_rgba(0,0,0,0.85)]"
              style={{
                background:
                  "radial-gradient(48% 48% at 50% 50%, rgba(212,162,76,0.14), #0b0a08 68%, #050504)",
              }}
            >
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(0deg, rgba(212,162,76,.07) 0 1px, transparent 1px 36px), repeating-linear-gradient(90deg, rgba(212,162,76,.07) 0 1px, transparent 1px 36px)",
                }}
              />
            </div>

            {/* Expanding Active Pulse Waves across the Radar Circle */}
            {hydrated && sweepActive && (
              <>
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#d4a24c]/45 pointer-events-none will-change-transform"
                  initial={{ scale: 0.04, opacity: 0.75 }}
                  animate={{ scale: 1, opacity: 0 }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: "easeOut" }}
                />
                <motion.div
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border border-[#f2c977]/30 pointer-events-none will-change-transform"
                  initial={{ scale: 0.04, opacity: 0.6 }}
                  animate={{ scale: 1, opacity: 0 }}
                  transition={{
                    duration: 4.5,
                    delay: 2.25,
                    repeat: Infinity,
                    ease: "easeOut",
                  }}
                />
              </>
            )}

            {/* Range Rings */}
            <div className="absolute left-1/2 top-1/2 w-[33.3%] h-[33.3%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4a24c]/25 pointer-events-none" />
            <div className="absolute left-1/2 top-1/2 w-[66.6%] h-[66.6%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4a24c]/25 pointer-events-none" />
            <div className="absolute left-1/2 top-1/2 w-full h-full -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#d4a24c]/20 pointer-events-none" />

            {/* Crosshairs */}
            <div className="absolute left-1/2 top-0 bottom-0 w-px bg-[#d4a24c]/20 -translate-x-1/2 pointer-events-none" />
            <div className="absolute top-1/2 left-0 right-0 h-px bg-[#d4a24c]/20 -translate-y-1/2 pointer-events-none" />

            {/* Range Labels */}
            <span className="absolute left-[51%] top-[2%] font-mono text-[9px] text-[#f2c977]">
              30 NM
            </span>
            <span className="absolute left-[51%] top-[18.5%] font-mono text-[9px] text-[#d4a24c]">
              20
            </span>
            <span className="absolute left-[51%] top-[35%] font-mono text-[9px] text-[#d4a24c]">
              10
            </span>

            {/* Compass */}
            <span className="absolute left-1/2 -top-6 -translate-x-1/2 font-mono text-[11px] font-semibold text-white">
              N
            </span>
            <span className="absolute left-1/2 -bottom-6 -translate-x-1/2 font-mono text-[11px] text-white/72">
              S
            </span>
            <span className="absolute top-1/2 -right-5 -translate-y-1/2 font-mono text-[11px] text-white/72">
              E
            </span>
            <span className="absolute top-1/2 -left-5 -translate-y-1/2 font-mono text-[11px] text-white/72">
              W
            </span>

            {/* Live 60fps Rotating Radar Sweep Beam (direct GPU transform, zero React re-renders) */}
            <div
              ref={sweepRef}
              className="absolute inset-0 rounded-full overflow-hidden pointer-events-none will-change-transform"
            >
              <div
                className="absolute inset-0"
                style={{
                  background:
                    "conic-gradient(from 0deg, transparent 305deg, rgba(212,162,76,0.08) 335deg, rgba(242,201,119,0.42) 359deg, transparent 360deg)",
                }}
              />
              <div
                className="absolute left-1/2 top-0 w-[2px] h-1/2 -translate-x-1/2 shadow-[0_0_12px_rgba(242,201,119,0.9)]"
                style={{
                  background:
                    "linear-gradient(to bottom, #ffffff, #f2c977 50%, rgba(212,162,76,0))",
                }}
              />
            </div>

            {/* Departure Flight Vector Arc for Selected Destination */}
            {cityVector && activeCity && (
              <svg
                viewBox="0 0 100 100"
                className="absolute inset-0 w-full h-full pointer-events-none z-[3]"
              >
                <motion.line
                  key={activeCity.name}
                  x1="50"
                  y1="50"
                  x2={cityVector.endX}
                  y2={cityVector.endY}
                  stroke="#f2c977"
                  strokeWidth="0.45"
                  strokeDasharray="1.5 1.5"
                  initial={prefersReduced ? false : { pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 0.9 }}
                  transition={{ duration: 0.85, ease: "easeOut" }}
                />
              </svg>
            )}

            {hydrated && cityVector && activeCity && !prefersReduced && (
              <motion.div
                key={`jet-${activeCity.name}`}
                className="absolute z-[5] pointer-events-none text-[#f2c977] drop-shadow-[0_0_10px_rgba(242,201,119,0.95)]"
                initial={{ left: "50%", top: "50%", opacity: 0 }}
                animate={{
                  left: ["50%", `${cityVector.endX}%`],
                  top: ["50%", `${cityVector.endY}%`],
                  opacity: [0, 1, 1, 0],
                }}
                transition={{
                  duration: 3.2,
                  repeat: Infinity,
                  repeatDelay: 0.9,
                  ease: "easeInOut",
                }}
                style={{ transform: "translate(-50%, -50%)" }}
              >
                <JetIcon className="w-4 h-4" rotation={cityVector.angle} />
              </motion.div>
            )}

            {/* Smooth-Gliding Gold Aircraft Blips (zero flicker, spaced interactive targets) */}
            {blips.map((b) => {
              const isHighlighted = selectedId === b.id;
              const blipVisual = (
                <>
                  {isHighlighted && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-full border border-[#f2c977] scale-125"
                    />
                  )}

                  <span
                    className={`block transition-transform duration-200 ${isHighlighted
                      ? "scale-125 text-[#f2c977] drop-shadow-[0_0_12px_rgba(242,201,119,0.95)]"
                      : b.onGround
                        ? "text-[#a97d34]"
                        : "text-[#d4a24c] drop-shadow-[0_0_6px_rgba(212,162,76,0.75)]"
                      }`}
                  >
                    <JetIcon className="w-4 h-4" rotation={b.track} />
                  </span>

                  {(b.showLabel || isHighlighted) && (
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute left-5 -top-2 whitespace-nowrap font-mono text-[9px] text-white bg-[#080807]/90 px-1.5 py-0.5 rounded-[2px] border border-[#d4a24c]/45"
                    >
                      <span className="text-[#f2c977]">{b.callsign}</span>{" "}
                      {fmtAltShort(b)}
                    </span>
                  )}
                </>
              );

              if (!b.interactive) {
                return (
                  <span
                    key={b.id}
                    aria-hidden="true"
                    style={{
                      left: `${b.x.toFixed(2)}%`,
                      top: `${b.y.toFixed(2)}%`,
                    }}
                    className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-[3] flex items-center justify-center w-6 h-6 transition-[left,top] duration-1000 ease-linear"
                  >
                    {blipVisual}
                  </span>
                );
              }

              return (
                <button
                  key={b.id}
                  type="button"
                  onMouseEnter={() => setSelectedId(b.id)}
                  onClick={() =>
                    handleSelectAircraft(b.id, b.callsign, b.type)
                  }
                  aria-label={`${b.callsign}${fmtAltShort(b) ? ` ${fmtAltShort(b)}` : ""} — ${b.type} at ${fmtAltFull(b)}`}
                  style={{
                    left: `${b.x.toFixed(2)}%`,
                    top: `${b.y.toFixed(2)}%`,
                  }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 z-[4] flex items-center justify-center w-6 h-6 transition-[left,top] duration-1000 ease-linear cursor-pointer"
                >
                  {blipVisual}
                </button>
              );
            })}

            {/* Center KDVT Marker */}
            <div className="pointer-events-none absolute left-1/2 top-1/2 w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#f2c977] shadow-[0_0_14px_3px_rgba(212,162,76,0.95)] z-[6]" />
            <span className="pointer-events-none absolute left-[calc(50%+10px)] top-[calc(50%+6px)] font-mono text-[10px] font-semibold tracking-[0.16em] text-white z-[6]">
              KDVT
            </span>
          </div>
        </ScrollParallax>
      </div>
    </section>
  );
}
