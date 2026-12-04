import { SITE } from "./site";

export interface FaqItem {
  question: string;
  answer: string;
  schemaAnswer: string;
  links?: { label: string; href: string }[];
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Where is Elevate at DVT located?",
    answer: `Elevate is at ${SITE.address.full}, in the Northwest Airpark at Phoenix Deer Valley Airport (KDVT).`,
    schemaAnswer: `Elevate is at ${SITE.address.full}, in the Northwest Airpark at Phoenix Deer Valley Airport (KDVT).`,
  },
  {
    question: "Is Elevate a public FBO?",
    answer:
      "No. Elevate is a private, invitation-based luxury hangar membership experience focused on discretion and personalized service.",
    schemaAnswer:
      "No. Elevate is a private, invitation-based luxury hangar membership experience.",
  },
  {
    question: "What amenities are available?",
    answer:
      "Members have access to reception, lounge, café/bar, boardroom, private hangar space, and coordinated line service.",
    schemaAnswer:
      "Members have access to reception, lounge, café/bar, boardroom, private hangar space, and coordinated line service.",
  },
  {
    question: "Do you offer Jet-A fuel?",
    answer:
      "Yes. Elevate provides on-site Jet-A with competitive, transparent tiered pricing and full-service handling support.",
    schemaAnswer:
      "Yes. Elevate provides on-site Jet-A with competitive, transparent tiered pricing and full-service handling support.",
  },
  {
    question: "What is priority runway access?",
    answer:
      "Elevate’s handling culture emphasizes expedited staging and priority runway access to reduce wait times from curb to climb.",
    schemaAnswer:
      "Elevate’s handling culture emphasizes expedited staging and priority runway access to reduce wait times from curb to climb.",
  },
  {
    question: "How do I request membership or a tour?",
    answer:
      "Use the request access form, call 480-251-5537, or email jonathant@elevateatdvt.com. Operations reviews inquiries privately.",
    schemaAnswer:
      "Use the request access form on elevateatdvt.com, call 480-251-5537, or email jonathant@elevateatdvt.com.",
    links: [{ label: "Request access form", href: "/#contact" }],
  },
  {
    question: "Which airport identifier should I use?",
    answer: "Deer Valley Airport uses IATA code DVT and ICAO code KDVT.",
    schemaAnswer: "Deer Valley Airport uses IATA code DVT and ICAO code KDVT.",
  },
  {
    question: "Can I store my aircraft overnight or seasonally?",
    answer:
      "Yes. Elevate supports both based and transient storage. Operations can discuss availability and hangar fit for your aircraft during the inquiry process.",
    schemaAnswer:
      "Yes. Elevate supports both based and transient storage. Operations can discuss availability and hangar fit during the inquiry process.",
  },
  {
    question: "What types of aircraft does Elevate accommodate?",
    answer:
      "The facility accommodates a range of general aviation aircraft, from single-engine piston to midsize jets. Contact Operations to confirm specific dimensions.",
    schemaAnswer:
      "The facility accommodates a range of general aviation aircraft, from single-engine piston to midsize jets.",
    links: [{ label: "Explore the facility", href: "/facility/" }],
  },
  {
    question: "Is crew support available?",
    answer:
      "Yes. Crews have access to the lounge, café, and coordination with Operations for staging, fuel, and ground transport.",
    schemaAnswer:
      "Yes. Crews have access to the lounge, café, and coordination with Operations for staging, fuel, and ground transport.",
  },
];

export const RELATED_PAGES = [
  { label: "Home", href: "/" },
  { label: "Facility", href: "/facility/" },
  { label: "Membership", href: "/membership/" },
  { label: "Fuel & Handling", href: "/fuel-handling/" },
  { label: "FAQ", href: "/faq/" },
  { label: "Request access", href: "/#contact" },
] as const;

export function buildSubpageJsonLd(opts: {
  path: string;
  pageName: string;
  breadcrumbName: string;
  description?: string;
  serviceName?: string;
  serviceDescription?: string;
}) {
  const base = "https://elevateatdvt.com";
  const pageUrl = `${base}${opts.path}`;
  const graph: Record<string, unknown>[] = [
    {
      "@type": "WebPage",
      "@id": `${pageUrl}#webpage`,
      name: opts.pageName,
      url: pageUrl,
      isPartOf: { "@id": `${base}/#website` },
      about: { "@id": `${base}/#localbusiness` },
      ...(opts.description ? { description: opts.description } : {}),
      inLanguage: "en-US",
      breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${pageUrl}#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
        {
          "@type": "ListItem",
          position: 2,
          name: opts.breadcrumbName,
          item: pageUrl,
        },
      ],
    },
  ];

  if (opts.serviceName && opts.serviceDescription) {
    graph.push({
      "@type": "Service",
      "@id": `${pageUrl}#service`,
      name: opts.serviceName,
      description: opts.serviceDescription,
      provider: { "@id": `${base}/#localbusiness` },
      url: pageUrl,
      areaServed: {
        "@type": "Place",
        name: "Phoenix Deer Valley Airport (KDVT)",
      },
    });
  }

  return {
    "@context": "https://schema.org",
    "@graph": graph,
  };
}

export function buildFaqJsonLd() {
  const base = "https://elevateatdvt.com";
  const pageUrl = `${base}/faq/`;
  const schemaItems = FAQ_ITEMS.filter((item) =>
    [
      "Where is Elevate at DVT located?",
      "Is Elevate a public FBO?",
      "Do you offer Jet-A fuel?",
      "How do I request membership or a tour?",
      "Can I store my aircraft overnight or seasonally?",
      "What types of aircraft does Elevate accommodate?",
      "Is crew support available?",
    ].includes(item.question)
  );

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "FAQPage",
        "@id": `${pageUrl}#faqpage`,
        url: pageUrl,
        isPartOf: { "@id": `${base}/#website` },
        about: { "@id": `${base}/#localbusiness` },
        inLanguage: "en-US",
        breadcrumb: { "@id": `${pageUrl}#breadcrumb` },
        mainEntity: schemaItems.map((item) => ({
          "@type": "Question",
          name: item.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: item.schemaAnswer,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${pageUrl}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${base}/` },
          { "@type": "ListItem", position: 2, name: "FAQ", item: pageUrl },
        ],
      },
    ],
  };
}

