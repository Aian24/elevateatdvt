export const SITE = {
  name: "Elevate at DVT",
  shortName: "ELEVATE",
  subLabel: "AT DVT",
  tagline: "Personalized aviation, in absolute privacy.",
  baseUrl: process.env.NEXT_PUBLIC_SITE_URL || "https://elevateatdvt.com",
  isDemoMode:
    process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
    process.env.VERCEL_ENV === "preview",
  phoneDisplay: "480 · 251 · 5537",
  phoneDashed: "480-251-5537",
  phoneHref: "tel:+14802515537",
  phoneSchema: "+1-480-251-5537",
  emailParts: ["jonathant", "elevateatdvt.com"] as const,
  operationsLead: "Jonathan Tribble",
  operationsRole: "Operations",
  address: {
    street: "22644 N 17th Ave",
    city: "Phoenix",
    state: "AZ",
    zip: "85027",
    country: "US",
    full: "22644 N 17th Ave, Phoenix, AZ 85027",
    airpark: "Deer Valley Airport · Northwest Airpark",
    airportName: "Phoenix Deer Valley Airport",
    iata: "DVT",
    icao: "KDVT",
    lat: 33.6925477,
    lon: -112.0959256,
    mapsUrl:
      "https://www.google.com/maps/search/?api=1&query=22644+N+17th+Ave+Phoenix+AZ+85027",
  },
  airportCoords: {
    lat: 33.6883,
    lon: -112.0825,
  },
  gaId: "G-980Q8MQ8YE",
} as const;

export const NAV_ITEMS = [
  { label: "Experience", href: "/#experience", isHomeAnchor: true },
  { label: "Facility", href: "/facility/", isHomeAnchor: false },
  { label: "Membership", href: "/membership/", isHomeAnchor: false },
  { label: "Fuel", href: "/fuel-handling/", isHomeAnchor: false },
  { label: "Airspace", href: "/#radar", isHomeAnchor: true },
  { label: "FAQ", href: "/faq/", isHomeAnchor: false },
] as const;

export interface ExperiencePillar {
  n: string;
  kicker: string;
  titleA: string;
  titleB: string;
  body: string;
  tag: string;
  img: string;
  objPosition: string;
  alt: string;
}

export const EXPERIENCE_PILLARS: ExperiencePillar[] = [
  {
    n: "01",
    kicker: "Privacy & Seclusion",
    titleA: "Off-airport.",
    titleB: "Out of sight.",
    body: "Tucked into the Northwest Airpark, Elevate sits apart from the main field — no crowds, no sightlines, no announcements. Your arrivals and departures remain entirely your own.",
    tag: "Absolute discretion",
    img: "/assets/sunset2.webp",
    objPosition: "center 42%",
    alt: "Sunset over the private ramp near Elevate at Deer Valley Airport",
  },
  {
    n: "02",
    kicker: "Priority Runway Access",
    titleA: "Wheels-up,",
    titleB: "without the wait.",
    body: "Expedited, dedicated handling from curb to climb — cars to the wing, aircraft staged and ready, and jump the line with Priority runway access for minimal hold short times. The only thing left on the schedule is you.",
    tag: "Expedited handling",
    img: "/assets/scene-02-runway.webp",
    objPosition: "center 54%",
    alt: "Aircraft on the runway with priority access at Deer Valley Airport",
  },
  {
    n: "03",
    kicker: "Fuel Pricing",
    titleA: "Jet-A on-site.",
    titleB: "Below preferred.",
    body: "A large Jet-A farm on the ramp and highly competitive pricing — fully transparent, every gallon, every time. No surprises, ever.",
    tag: "Tiered Fuel Rates",
    img: "/assets/IMG_6125.webp",
    objPosition: "center 52%",
    alt: "Elevate at DVT lounge and café with competitive Jet-A fuel service nearby",
  },
  {
    n: "04",
    kicker: "Lounge & Meeting Space",
    titleA: "A room that works",
    titleB: "as hard as you.",
    body: "A luxurious lounge and private meeting space for the hours between flights — quiet, comfortable, and completely yours. Conduct business or simply unwind.",
    tag: "Private lounge",
    img: "/assets/scene-04-lounge.webp",
    objPosition: "center 46%",
    alt: "Private members lounge and meeting space at Elevate at DVT",
  },
  {
    n: "05",
    kicker: "Private Hangar Space",
    titleA: "Your aircraft.",
    titleB: "Your hangar.",
    body: "Dedicated private hangar space, secure storage, and white-glove line service around the clock — a home for your aircraft, kept precisely to your standard.",
    tag: "Yours, exclusively",
    img: "/assets/scene-05-hangar.webp",
    objPosition: "center 56%",
    alt: "Private hangar bay for member aircraft at Elevate at DVT",
  },
];

export interface GallerySpace {
  id: string;
  img: string;
  tag: string;
  title: string;
  description: string;
  spanWide?: boolean;
}

export const FACILITY_GALLERY: GallerySpace[] = [
  {
    id: "reception",
    img: "/assets/g-reception.webp",
    tag: "Arrival",
    title: "Reception",
    description:
      "Discreet arrival and coordinated ramp access. Crew and principals enter separately from the public airfield.",
  },
  {
    id: "lounge",
    img: "/assets/g-lounge.webp",
    tag: "Relax",
    title: "Members' Lounge",
    description:
      "A calm, private space between flights with comfortable seating and curated finishes.",
  },
  {
    id: "bar",
    img: "/assets/g-barlong.webp",
    tag: "Refuel",
    title: "The Bar",
    description:
      "Refined hospitality and a relaxed atmosphere for crews and principals before or after a flight.",
  },
  {
    id: "cafe",
    img: "/assets/g-bar.webp",
    tag: "Café",
    title: "Coffee & Bites",
    description:
      "Espresso, refreshments, and curated light fare ready around your departure window.",
    spanWide: true,
  },
  {
    id: "boardroom",
    img: "/assets/g-meeting.webp",
    tag: "Work",
    title: "The Boardroom",
    description:
      "A quiet, fully equipped room for calls, preflight briefings, and meetings with complete privacy.",
    spanWide: true,
  },
];

export interface MemberCity {
  name: string;
  bearingDeg: number;
  distanceLabel: string;
}

export const MEMBER_CITIES: MemberCity[] = [
  { name: "Aspen", bearingDeg: 35, distanceLabel: "KASE" },
  { name: "Scottsdale", bearingDeg: 122, distanceLabel: "KSDL" },
  { name: "Van Nuys", bearingDeg: 274, distanceLabel: "KVNY" },
  { name: "Jackson Hole", bearingDeg: 10, distanceLabel: "KJAC" },
  { name: "Sun Valley", bearingDeg: 348, distanceLabel: "KSUN" },
  { name: "Napa", bearingDeg: 298, distanceLabel: "KAPC" },
  { name: "Cabo", bearingDeg: 168, distanceLabel: "MMSD" },
  { name: "Palm Springs", bearingDeg: 266, distanceLabel: "KPSP" },
  { name: "Vail", bearingDeg: 42, distanceLabel: "KEGE" },
  { name: "Telluride", bearingDeg: 48, distanceLabel: "KTEX" },
  { name: "Las Vegas", bearingDeg: 312, distanceLabel: "KLAS" },
  { name: "Nantucket", bearingDeg: 68, distanceLabel: "KACK" },
];

export const TRUST_CHIPS = [
  "Deer Valley · KDVT",
  "By appointment",
  "Private membership",
  "Discreet arrivals",
] as const;

export function buildHomeJsonLd() {
  const url = "https://elevateatdvt.com";
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": `${url}/#website`,
        url: `${url}/`,
        name: SITE.name,
        alternateName: ["ElevateatDVT", "Elevate DVT", "elevateatdvt.com"],
        description: "Private luxury hangar at Deer Valley Airport (KDVT).",
        publisher: { "@id": `${url}/#organization` },
        inLanguage: "en-US",
      },
      {
        "@type": "WebPage",
        "@id": `${url}/#webpage`,
        url: `${url}/`,
        name: "Elevate at DVT — Private Luxury Hangar at Deer Valley Airport",
        isPartOf: { "@id": `${url}/#website` },
        about: { "@id": `${url}/#localbusiness` },
        description:
          "The premier luxury hangar at Deer Valley Airport (KDVT). Discreet private aviation with priority runway access, competitive fuel pricing, and full service.",
        inLanguage: "en-US",
      },
      {
        "@type": "LocalBusiness",
        "@id": `${url}/#localbusiness`,
        name: SITE.name,
        alternateName: [
          "ElevateatDVT",
          "Elevate DVT",
          "Elevate Hangar Deer Valley",
        ],
        url: `${url}/`,
        image: [
          `${url}/assets/og-image.jpg`,
          `${url}/assets/exterior-facade.webp`,
        ],
        logo: {
          "@type": "ImageObject",
          url: `${url}/assets/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        telephone: SITE.phoneSchema,
        priceRange: "$$$$",
        description:
          "Private luxury hangar membership at Deer Valley Airport (KDVT) offering priority runway access, competitive Jet-A pricing, lounge, boardroom, and full-service line handling.",
        containedInPlace: {
          "@type": "Airport",
          name: SITE.address.airportName,
          iataCode: SITE.address.iata,
          icaoCode: SITE.address.icao,
        },
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE.address.street,
          addressLocality: SITE.address.city,
          addressRegion: SITE.address.state,
          postalCode: SITE.address.zip,
          addressCountry: SITE.address.country,
        },
        geo: {
          "@type": "GeoCoordinates",
          latitude: SITE.address.lat,
          longitude: SITE.address.lon,
        },
        areaServed: [
          {
            "@type": "Airport",
            name: SITE.address.airportName,
            iataCode: SITE.address.iata,
            icaoCode: SITE.address.icao,
          },
          { "@type": "City", name: "Phoenix" },
          { "@type": "City", name: "Scottsdale" },
          { "@type": "City", name: "Paradise Valley" },
          { "@type": "State", name: "Arizona" },
          { "@type": "DefinedRegion", addressCountry: "US", postalCode: "85027" },
          { "@type": "DefinedRegion", addressCountry: "US", postalCode: "85253" },
          { "@type": "DefinedRegion", addressCountry: "US", postalCode: "85254" },
          { "@type": "DefinedRegion", addressCountry: "US", postalCode: "85255" },
          { "@type": "DefinedRegion", addressCountry: "US", postalCode: "85260" },
        ],
        amenityFeature: [
          {
            "@type": "LocationFeatureSpecification",
            name: "Private Hangar Space",
            value: true,
          },
          {
            "@type": "LocationFeatureSpecification",
            name: "On-Site Jet-A Fuel Farm",
            value: true,
          },
          {
            "@type": "LocationFeatureSpecification",
            name: "Priority Runway Access",
            value: true,
          },
          {
            "@type": "LocationFeatureSpecification",
            name: "Private Members' Lounge",
            value: true,
          },
          {
            "@type": "LocationFeatureSpecification",
            name: "Executive Boardroom & Preflight Briefing Room",
            value: true,
          },
          {
            "@type": "LocationFeatureSpecification",
            name: "Café & Bar",
            value: true,
          },
        ],
        hasMap: SITE.address.mapsUrl,
        contactPoint: {
          "@type": "ContactPoint",
          telephone: SITE.phoneSchema,
          contactType: "customer service",
          areaServed: "US",
          availableLanguage: "English",
        },
        employee: { "@id": `${url}/#jonathan-tribble` },
        makesOffer: [
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Private Hangar Membership",
              description:
                "Dedicated private hangar space and white-glove line service at Deer Valley Airport.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Priority Runway Access",
              description:
                "Expedited handling and priority runway access for member aircraft at KDVT.",
            },
          },
          {
            "@type": "Offer",
            itemOffered: {
              "@type": "Service",
              name: "Competitive Jet-A Fuel",
              description:
                "On-site Jet-A with transparent, competitive tiered fuel pricing.",
            },
          },
        ],
      },
      {
        "@type": "Organization",
        "@id": `${url}/#organization`,
        name: SITE.name,
        alternateName: ["ElevateatDVT", "Elevate DVT", "elevateatdvt.com"],
        url: `${url}/`,
        logo: {
          "@type": "ImageObject",
          url: `${url}/assets/apple-touch-icon.png`,
          width: 180,
          height: 180,
        },
        telephone: SITE.phoneSchema,
        address: {
          "@type": "PostalAddress",
          streetAddress: SITE.address.street,
          addressLocality: SITE.address.city,
          addressRegion: SITE.address.state,
          postalCode: SITE.address.zip,
          addressCountry: SITE.address.country,
        },
      },
      {
        "@type": "Person",
        "@id": `${url}/#jonathan-tribble`,
        name: SITE.operationsLead,
        jobTitle: SITE.operationsRole,
        worksFor: { "@id": `${url}/#organization` },
        telephone: SITE.phoneSchema,
        url: `${url}/#contact`,
      },
    ],
  };
}

