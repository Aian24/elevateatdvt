import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { buildSocialMetadata, buildSubpageJsonLd } from "@/data/pages";
import { SITE } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/SubpageShell";
import { TrackedAnchor } from "@/components/TrackedAnchor";
import { ScrollParallax, ScrollReveal } from "@/components/AirplaneAnimations";

export const metadata: Metadata = {
  title: "Private Hangar Facility at Deer Valley Airport",
  description:
    "Explore Elevate private luxury hangar facility at Deer Valley Airport (KDVT): lounge, boardroom, secure hangar space, and discreet aviation amenities.",
  alternates: {
    canonical: "/facility/",
    languages: {
      "en-US": "/facility/",
      "x-default": "/facility/",
    },
  },
  ...buildSocialMetadata({
    title: "Private Hangar Facility at Deer Valley Airport | Elevate at DVT",
    description:
      "Explore Elevate private luxury hangar facility at Deer Valley Airport (KDVT): lounge, boardroom, secure hangar space, and discreet aviation amenities.",
    url: "/facility/",
    alt: "Elevate at DVT private hangar facility at Phoenix Deer Valley Airport",
  }),
};

const FACILITY_SPACES = [
  {
    name: "Reception",
    detail:
      "Discreet arrival and coordinated ramp access. Crew and principals enter separately from the public airfield.",
    img: "/assets/g-reception.webp",
  },
  {
    name: "Members’ lounge",
    detail:
      "A calm, private space between flights with comfortable seating and curated finishes.",
    img: "/assets/g-lounge.webp",
  },
  {
    name: "Café & bar",
    detail:
      "Espresso, refreshments, and a relaxed atmosphere for crews and principals before or after a flight.",
    img: "/assets/g-barlong.webp",
  },
  {
    name: "Boardroom",
    detail:
      "A quiet, fully equipped room for calls, preflight briefings, and meetings with complete privacy.",
    img: "/assets/g-meeting.webp",
  },
  {
    name: "Private hangar bays",
    detail:
      "Secure, climate-conscious storage kept to member standards with dedicated line service.",
    img: "/assets/scene-05-hangar.webp",
  },
];

export default function FacilityPage() {
  const jsonLd = buildSubpageJsonLd({
    path: "/facility/",
    pageName: "Private Hangar Facility at Deer Valley Airport",
    breadcrumbName: "Facility",
    description:
      "Private hangar bays, members lounge, boardroom, café, and discreet aviation facility at Phoenix Deer Valley Airport (KDVT).",
    serviceName: "Private Hangar Facility",
    serviceDescription:
      "Lounge, boardroom, secure hangar space, and discreet aviation amenities at Deer Valley Airport.",
    primaryImagePath: "/assets/exterior-facade.webp",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <SubpageShell
        kicker="The Facility · KDVT"
        titleLine1="A private world"
        titleLine2="past the ramp."
        lede="Lounge, café, boardroom, and dedicated hangar space — designed for discreet travel at Deer Valley Airport."
        breadcrumb="Facility"
      >
        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              A private hangar world at Deer Valley Airport
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Elevate at DVT is a private luxury hangar community in the Northwest
              Airpark at Phoenix Deer Valley Airport (KDVT). The facility is
              designed for owners and operators who want discreet arrivals,
              dedicated aircraft space, and a refined place to wait, work, or
              transition between flights.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              Unlike busy general aviation lobbies, Elevate is intentionally
              secluded. Members move from curb to aircraft with privacy,
              predictability, and white-glove handling — without the friction of a
              public FBO environment.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-6">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Inside the facility
            </h2>
            <ScrollParallax offset={16}>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
                {FACILITY_SPACES.map((space, idx) => (
                  <div
                    key={space.name}
                    className={`group rounded-sm border border-white/15 bg-[#11100d] overflow-hidden hover:border-[#d4a24c]/55 transition-colors ${idx === FACILITY_SPACES.length - 1
                      ? "sm:col-span-2 sm:max-w-lg sm:mx-auto sm:w-full"
                      : ""
                      }`}
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-[#080807]">
                      <Image
                        src={space.img}
                        alt={`${space.name} inside Elevate at DVT private hangar facility at Phoenix Deer Valley Airport (KDVT)`}
                        fill
                        sizes="(max-width: 640px) 100vw, 480px"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                    <div className="p-5">
                      <h3 className="font-serif text-xl text-white mb-1.5">
                        {space.name}
                      </h3>
                      <p className="text-sm font-light leading-relaxed text-white/75">
                        {space.detail}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollParallax>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Why Deer Valley Airport (KDVT)
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Deer Valley Airport is one of the busiest general aviation airports
              in the United States, handling over 100,000 operations annually. Its
              location in north Phoenix provides fast access to Scottsdale,
              Paradise Valley, and the I-17 corridor without the congestion of Sky
              Harbor.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              From Elevate, members stage for Aspen, Van Nuys, Jackson Hole, Cabo,
              Sun Valley, Napa, and other frequent destinations with aircraft ready
              and{" "}
              <Link
                href="/fuel-handling/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                competitive Jet-A fuel
              </Link>{" "}
              available on site. The airport&apos;s two parallel runways and
              responsive tower make it one of the most efficient GA fields in the
              Southwest.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Serving Scottsdale, Paradise Valley &amp; North Phoenix
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Positioned at {SITE.address.full} in the Northwest Airpark, Elevate
              gives Phoenix, Scottsdale, and Paradise Valley aircraft owners a
              private home base minutes from Loop 101 and I-17 — without the ramp
              saturation or counter queues often encountered at busier Valley
              fields.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Hangar specifications
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Elevate&apos;s hangar bays accommodate a range of general aviation
              aircraft, from single-engine piston to midsize jets. Specific
              dimensions and availability vary by bay. Operations can discuss fit
              for your aircraft type during the{" "}
              <Link
                href="/membership/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                membership inquiry
              </Link>{" "}
              process.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Who the facility is for
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Elevate is built for private aircraft owners, family offices, flight
              departments, and operators who value discretion, schedule control,
              and a consistent standard of service. Whether you base full-time or
              need transient support during seasonal travel, the facility adapts to
              your pattern.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              <Link
                href="/membership/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                Membership
              </Link>{" "}
              is private and by invitation. To tour availability or discuss hangar
              fit,{" "}
              <Link
                href="#inquire"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                request access
              </Link>{" "}
              or call Operations at{" "}
              <TrackedAnchor
                href={SITE.phoneHref}
                eventName="contact_click"
                eventParams={{ method: "phone", location: "facility_body" }}
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                {SITE.phoneDashed}
              </TrackedAnchor>
              .
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-3">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Frequently asked about the facility
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              For answers about location, amenities, fuel, and how to request
              access, visit the{" "}
              <Link
                href="/faq/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                FAQ page
              </Link>
              .
            </p>
          </section>
        </ScrollReveal>
      </SubpageShell>
    </>
  );
}

