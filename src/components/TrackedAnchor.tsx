"use client";

import type { AnchorHTMLAttributes } from "react";
import { trackGaEvent } from "@/lib/analytics";

interface TrackedAnchorProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  eventName?: string;
  eventParams?: Record<string, string | number | boolean>;
}

/**
 * Anchor element that reports GA4 engagement events on click while keeping parent Server Components clean.
 */
export function TrackedAnchor({
  eventName = "contact_click",
  eventParams,
  onClick,
  ...props
}: TrackedAnchorProps) {
  return (
    <a
      {...props}
      onClick={(e) => {
        onClick?.(e);
        trackGaEvent(eventName, eventParams);
      }}
    />
  );
}
