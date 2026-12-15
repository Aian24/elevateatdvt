import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { buildSocialMetadata, buildSubpageJsonLd } from "@/data/pages";
import { SITE } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/SubpageShell";
import { TrackedAnchor } from "@/components/TrackedAnchor";
import { ScrollReveal } from "@/components/AirplaneAnimations";

export const metadata: Metadata = {
  title: "Transient & Seasonal Hangar at KDVT",
  description:
    "Overnight and seasonal private hangar stays at Deer Valley Airport (KDVT, AZ 85027) with on-site Jet-A fueling and expedited crew handling.",
  alternates: {
    canonical: "/transient-hangar/",
    languages: {
      "en-US": "/transient-hangar/",
      "x-default": "/transient-hangar/",
    },
  },
  ...buildSocialMetadata({
    title: "Transient & Seasonal Hangar at KDVT | Elevate at DVT",
    description:
      "Overnight and seasonal private hangar stays at Deer Valley Airport (KDVT, AZ 85027) with on-site Jet-A fueling and expedited crew handling.",
    url: "/transient-hangar/",
    alt: "Transient and seasonal private hangar storage at Elevate at DVT",
  }),
};

const TRANSIENT_FEATURES = [
  "Overnight and winter seasonal hangar accommodations subject to aircraft fit",
  "Supports general aviation aircraft from single-engine piston through midsize jets",
  "Large on-site Jet-A fuel farm independent of third-party tanker schedules",
  "Direct cars-to-the-wing coordination for discreet principal and crew transitions",
  "Crew access to the private lounge, espresso bar, café, and boardroom between legs",
  "Single Operations point of contact for staging, fuel, and ground transport",
];

export default function TransientHangarPage() {
  const jsonLd = buildSubpageJsonLd({
    path: "/transient-hangar/",
    pageName: "Transient & Seasonal Private Hangar Storage at KDVT",
    breadcrumbName: "Transient Hangar",
    description:
      "Overnight and seasonal hangar stays, priority handling, and on-site Jet-A at Phoenix Deer Valley Airport (KDVT).",
    serviceName: "Transient & Seasonal Aircraft Hangar Storage",
    serviceDescription:
      "Coordinated overnight, event-season, and winter hangar accommodations with on-site Jet-A and crew handling at KDVT.",
    primaryImagePath: "/assets/scene-05-hangar.webp",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <SubpageShell
        kicker="Transient &amp; Seasonal Stays · KDVT"
        titleLine1="Transient storage,"
        titleLine2="without the crowd."
        lede="Protected hangar stays, on-site Jet-A, and discreet crew support for visiting aircraft in Phoenix and Scottsdale."
        breadcrumb="Transient Hangar"
        sourcePath="/transient-hangar/"
        defaultInterest="facility"
      >
        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Overnight &amp; winter seasonal stays at Deer Valley
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Visiting aircraft flying into the Phoenix and Scottsdale corridor
              often face packed tie-down ramps and delayed tanker trucks during
              peak winter travel, holidays, and major Valley events. At Elevate
              ({SITE.address.full}), Operations coordinates protected transient
              and seasonal hangar bays so your aircraft remains indoors and
              departure-ready.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              Whether staging for a quick overnight turn or spending the season
              between Scottsdale, Aspen, Van Nuys, and Napa, crews and principals
              receive the same private, white-glove standard.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-5">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              What visiting aircraft &amp; crews receive
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              {TRANSIENT_FEATURES.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 p-4 rounded-sm border border-white/15 bg-[#11100d]"
                >
                  <Check className="w-4 h-4 text-[#d4a24c] mt-0.5 shrink-0" />
                  <span className="text-sm font-light leading-relaxed text-white/85">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Confirm aircraft fit &amp; ramp timing
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Hangar availability and bay fit depend on aircraft dimensions and
              schedule dates. Share your tail profile, arrival window, and{" "}
              <Link
                href="/fuel-handling/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                Jet-A fuel expectations
              </Link>{" "}
              ahead of departure using{" "}
              <Link
                href="#inquire"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                the request form below
              </Link>
              , or contact {SITE.operationsLead} at{" "}
              <TrackedAnchor
                href={SITE.phoneHref}
                eventName="contact_click"
                eventParams={{
                  method: "phone",
                  location: "transient_hangar_body",
                }}
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                {SITE.phoneDashed}
              </TrackedAnchor>
              . You can also explore{" "}
              <Link
                href="/membership/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                full-time membership
              </Link>{" "}
              or{" "}
              <Link
                href="/scottsdale-hangar-alternative/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                our Scottsdale alternative overview
              </Link>
              .
            </p>
          </section>
        </ScrollReveal>
      </SubpageShell>
    </>
  );
}

