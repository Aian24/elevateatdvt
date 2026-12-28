"use client";

import { useEffect } from "react";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Loads Google Analytics 4 after first user interaction or post-load idle delay
 * while queueing any early conversion events in dataLayer immediately.
 */
export function DeferredAnalytics({ gaId }: { gaId: string }) {
  useEffect(() => {
    if (!gaId) return;

    window.dataLayer = window.dataLayer || [];
    if (typeof window.gtag !== "function") {
      window.gtag = function gtag() {
        // gtag.js requires a genuine Arguments object on dataLayer, not an Array.
        // eslint-disable-next-line prefer-rest-params
        window.dataLayer?.push(arguments);
      };
    }

    let loaded = false;
    let timer: ReturnType<typeof setTimeout> | null = null;
    const events = [
      "pointerdown",
      "scroll",
      "keydown",
      "touchstart",
    ] as const;

    const cleanup = () => {
      if (timer) {
        clearTimeout(timer);
        timer = null;
      }
      for (const evt of events) {
        window.removeEventListener(evt, loadScript);
      }
    };

    const loadScript = () => {
      if (loaded) return;
      loaded = true;
      cleanup();

      window.gtag?.("js", new Date());
      window.gtag?.("config", gaId, { anonymize_ip: true });

      const s = document.createElement("script");
      s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
      s.async = true;
      document.head.appendChild(s);
    };

    for (const evt of events) {
      window.addEventListener(evt, loadScript, { once: true, passive: true });
    }

    const scheduleIdle = () => {
      timer = setTimeout(loadScript, 5500);
    };

    if (document.readyState === "complete") {
      scheduleIdle();
    } else {
      window.addEventListener("load", scheduleIdle, { once: true });
    }

    return () => {
      cleanup();
      window.removeEventListener("load", scheduleIdle);
    };
  }, [gaId]);

  return null;
}

