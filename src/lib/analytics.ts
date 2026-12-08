declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/**
 * Safely dispatches a GA4 event when gtag is loaded in production.
 */
export function trackGaEvent(
  eventName: string,
  params?: Record<string, string | number | boolean>
) {
  if (typeof window !== "undefined" && typeof window.gtag === "function") {
    window.gtag("event", eventName, params);
  }
}
