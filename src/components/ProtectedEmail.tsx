"use client";

import { Mail } from "lucide-react";
import { useHydrated } from "@/components/AirplaneAnimations";
import { SITE } from "@/data/site";
import { trackGaEvent } from "@/lib/analytics";

interface ProtectedEmailProps {
  location: string;
  className?: string;
  fallbackText?: string;
  showIcon?: boolean;
}

/**
 * Renders the Operations email link only after client hydration from split parts
 * so static HTML scrapers and crawlers cannot harvest the raw address.
 */
export function ProtectedEmail({
  location,
  className = "",
  fallbackText = "Email Operations",
  showIcon = false,
}: ProtectedEmailProps) {
  const hydrated = useHydrated();
  const [user, domain] = SITE.emailParts;
  const email = `${user}@${domain}`;

  if (!hydrated) {
    return (
      <span className={className}>
        {showIcon && <Mail className="w-3.5 h-3.5 text-[#d4a24c]" aria-hidden="true" />}
        <span>{fallbackText}</span>
      </span>
    );
  }

  return (
    <a
      href={`mailto:${email}`}
      onClick={() =>
        trackGaEvent("contact_click", {
          method: "email",
          contact_type: "email",
          location,
        })
      }
      className={className}
    >
      {showIcon && <Mail className="w-3.5 h-3.5 text-[#d4a24c]" aria-hidden="true" />}
      <span>{email}</span>
    </a>
  );
}
