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
  title: "Jet-A Fuel & Handling at KDVT",
  description:
    "Competitive on-site Jet-A fuel, priority runway access, and full-service line handling for jets and aircraft at Phoenix Deer Valley Airport (KDVT).",
  alternates: {
    canonical: "/fuel-handling/",
    languages: {
      "en-US": "/fuel-handling/",
      "x-default": "/fuel-handling/",
    },
  },
  ...buildSocialMetadata({
    title: "Jet-A Fuel & Handling at KDVT | Elevate at DVT",
    description:
      "Competitive on-site Jet-A fuel, priority runway access, and full-service line handling for jets and aircraft at Phoenix Deer Valley Airport (KDVT).",
    url: "/fuel-handling/",
    alt: "Jet-A fuel and priority aircraft handling at Elevate at DVT",
  }),
};

const HANDLING_POINTS = [
  "Cars to the wing coordination",
  "Aircraft staged and ready for departure",
  "Priority runway access culture for reduced hold-short time",
  "Secure hangar movement and white-glove line service",
];

export default function FuelHandlingPage() {
  const jsonLd = buildSubpageJsonLd({
    path: "/fuel-handling/",
    pageName: "Jet-A Fuel and Handling at Elevate DVT",
    breadcrumbName: "Fuel & Handling",
    description:
      "Competitive on-site Jet-A fuel, priority runway access, and full-service aircraft handling at Phoenix Deer Valley Airport (KDVT).",
    serviceName: "Jet-A Fuel & Priority Handling",
    serviceDescription:
      "On-site Jet-A with competitive pricing and full-service line handling at Deer Valley Airport.",
    primaryImagePath: "/assets/scene-02-runway.webp",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <SubpageShell
        kicker="Fuel & Handling"
        titleLine1="Jet-A on-site."
        titleLine2="Wheels-up without the wait."
        lede="Transparent fuel pricing and expedited handling built around your schedule at KDVT."
        breadcrumb="Fuel & Handling"
      >
        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Fuel and handling at Elevate
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Elevate supports members with on-site Jet-A access and full-service
              line handling at Deer Valley Airport. The goal is simple: aircraft
              staged, fueled, and ready with minimal wait and no surprises.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Competitive Jet-A pricing
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              A large Jet-A farm supports transparent, tiered fuel pricing. Members
              can plan costs clearly — every gallon accounted for, with
              competitive rates designed to stay below preferred pricing models
              where available.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-5">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Priority runway access &amp; expedited handling
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              {HANDLING_POINTS.map((point) => (
                <li
                  key={point}
                  className="flex items-start gap-3 p-4 rounded-sm border border-white/15 bg-[#11100d]"
                >
                  <Check className="w-4 h-4 text-[#d4a24c] mt-0.5 shrink-0" />
                  <span className="text-sm font-light leading-relaxed text-white/85">
                    {point}
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Full-service support
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              From arrival through departure, Elevate’s operations team focuses on
              schedule integrity. Whether you are turning quickly or overnighting,
              handling is built around discretion and precision.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Fuel farm and capacity
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Elevate maintains a large on-site Jet-A fuel farm, allowing members
              to fuel without relying on third-party tanker schedules. This means
              faster turnarounds and consistent availability, even during peak
              travel periods like holidays and major events in Scottsdale and
              Phoenix.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-5">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Flight department &amp; chief pilot quick-turn guide
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Whether repositioning between Scottsdale, Aspen, Van Nuys, or Los
              Cabos, flight departments can coordinate fuel uplift, ramp vehicle
              transfers, and aircraft staging directly ahead of arrival so crew
              duty time and departure windows stay protected.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
              <div className="p-4 rounded-sm border border-white/15 bg-[#11100d] space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d4a24c]">
                  01 · Pre-Arrival Note
                </div>
                <h3 className="font-serif text-lg text-white">
                  Coordinate Uplift
                </h3>
                <p className="text-xs font-light leading-relaxed text-white/78">
                  Send ETA, tail type, and Jet-A gallon expectations directly to Operations ahead of wheels-down.
                </p>
              </div>
              <div className="p-4 rounded-sm border border-white/15 bg-[#11100d] space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d4a24c]">
                  02 · Curb to Wing
                </div>
                <h3 className="font-serif text-lg text-white">
                  Ramp &amp; Lounges
                </h3>
                <p className="text-xs font-light leading-relaxed text-white/78">
                  Principals step straight into waiting vehicles or private reception while crews utilize the café and boardroom.
                </p>
              </div>
              <div className="p-4 rounded-sm border border-white/15 bg-[#11100d] space-y-1.5">
                <div className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#d4a24c]">
                  03 · Departure Ready
                </div>
                <h3 className="font-serif text-lg text-white">
                  Priority Staging
                </h3>
                <p className="text-xs font-light leading-relaxed text-white/78">
                  Aircraft are fueled from our on-site farm and pre-staged for expedited KDVT runway departure.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Talk with Operations
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              For fuel expectations, hangar movement, or handling notes for an
              upcoming trip, contact {SITE.operationsLead} at{" "}
              <TrackedAnchor
                href={SITE.phoneHref}
                eventName="contact_click"
                eventParams={{ method: "phone", location: "fuel_handling_body" }}
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                {SITE.phoneDashed}
              </TrackedAnchor>{" "}
              or{" "}
              <Link
                href="#inquire"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                submit a request
              </Link>
              . You can also explore{" "}
              <Link
                href="/transient-hangar/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                transient hangar stays
              </Link>
              , view our{" "}
              <Link
                href="/facility/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                facility
              </Link>
              , or check{" "}
              <Link
                href="/membership/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                membership options
              </Link>
              .
            </p>
          </section>
        </ScrollReveal>
      </SubpageShell>
    </>
  );
}

