import { trackGaEvent } from "@/lib/analytics";

export type InquiryInterestId =
  | "membership"
  | "facility"
  | "fuel"
  | "general";

export interface InquiryInterestOption {
  id: InquiryInterestId;
  label: string;
  placeholder: string;
}

export const INQUIRY_INTERESTS: InquiryInterestOption[] = [
  {
    id: "membership",
    label: "Private Hangar Membership",
    placeholder:
      "Aircraft type, based vs. seasonal/transient timing, or membership questions",
  },
  {
    id: "facility",
    label: "Facility Tour & Aircraft Fit",
    placeholder:
      "Aircraft type or dimensions, preferred tour window, or hangar bay questions",
  },
  {
    id: "fuel",
    label: "On-Site Jet-A Fuel & Handling",
    placeholder:
      "Aircraft type, estimated fuel volume, or arrival & ramp staging notes",
  },
  {
    id: "general",
    label: "General Operations Inquiry",
    placeholder: "Aircraft, timing, or membership questions",
  },
];

const LANDING_STORAGE_KEY = "elevate_first_landing";

export function getInterestLabel(id: InquiryInterestId): string {
  return (
    INQUIRY_INTERESTS.find((item) => item.id === id)?.label ||
    INQUIRY_INTERESTS[3].label
  );
}

export function getInterestPlaceholder(id: InquiryInterestId): string {
  return (
    INQUIRY_INTERESTS.find((item) => item.id === id)?.placeholder ||
    INQUIRY_INTERESTS[3].placeholder
  );
}

/**
 * Records the visitor's initial landing path and UTM params (if present) once per browser session
 * so organic SEO attribution stays intact if they browse before submitting.
 */
export function recordLandingContext(): {
  landingPage: string;
  currentPath: string;
} {
  if (typeof window === "undefined") {
    return { landingPage: "/", currentPath: "/" };
  }

  const currentPath = window.location.pathname || "/";
  const params = new URLSearchParams(window.location.search);

  let landingPage = "";
  try {
    const existing = window.sessionStorage.getItem(LANDING_STORAGE_KEY);
    if (existing) {
      landingPage = existing;
    } else {
      const utmKeys = ["utm_source", "utm_medium", "utm_campaign"];
      const utms = utmKeys
        .map((k) => {
          const val = params.get(k);
          return val ? `${k}=${val}` : "";
        })
        .filter(Boolean);
      landingPage = utms.length
        ? `${currentPath} (${utms.join(", ")})`
        : currentPath;
      window.sessionStorage.setItem(LANDING_STORAGE_KEY, landingPage);
    }
  } catch {
    landingPage = currentPath;
  }

  return { landingPage, currentPath };
}

export async function fetchChallengeToken(): Promise<string> {
  for (const endpoint of ["/api/inquire/", "/inquire.php"]) {
    try {
      const res = await fetch(endpoint, {
        method: "GET",
        cache: "no-store",
        headers: { Accept: "application/json" },
      });
      if (!res.ok) continue;
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        token?: string;
      } | null;
      if (json?.ok && json.token) {
        return json.token;
      }
    } catch {
      // try next endpoint
    }
  }
  return "";
}

export async function submitInquiry(input: {
  name: string;
  email: string;
  phone: string;
  notes: string;
  interest: InquiryInterestId;
  sourcePage: string;
  landingPage: string;
  honeypot: string;
  honeypotAlt: string;
  startedAt: number;
  token: string;
}): Promise<void> {
  const payload = JSON.stringify({
    name: input.name.trim(),
    email: input.email.trim(),
    phone: input.phone.trim(),
    notes: input.notes.trim(),
    interest: getInterestLabel(input.interest),
    source_page: input.sourcePage,
    landing_page: input.landingPage,
    company_url: input.honeypot,
    website_url: input.honeypotAlt,
    form_started: input.startedAt,
    _token: input.token,
  });

  let res = await fetch("/api/inquire/", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: payload,
  });

  if (res.status === 404 || res.status === 405) {
    res = await fetch("/inquire.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: payload,
    });
  }

  const json = (await res.json().catch(() => ({ ok: false }))) as {
    ok?: boolean;
    error?: string;
  };
  if (!res.ok || !json.ok) {
    throw new Error(json.error || "Send failed");
  }

  trackGaEvent("generate_lead", {
    form_name: "request_access",
    method: "website_form",
    interest: input.interest,
    source_page: input.sourcePage,
  });
}

