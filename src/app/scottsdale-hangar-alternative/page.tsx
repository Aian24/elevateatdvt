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
  title: "Scottsdale Hangar Alternative (KDVT)",
  description:
    "Private hangar membership at Phoenix Deer Valley Airport (KDVT, AZ 85027) — an uncrowded Scottsdale and Paradise Valley aircraft storage alternative.",
  alternates: {
    canonical: "/scottsdale-hangar-alternative/",
    languages: {
      "en-US": "/scottsdale-hangar-alternative/",
      "x-default": "/scottsdale-hangar-alternative/",
    },
  },
  ...buildSocialMetadata({
    title: "Scottsdale Hangar Alternative (KDVT) | Elevate at DVT",
    description:
      "Private hangar membership at Phoenix Deer Valley Airport (KDVT, AZ 85027) — an uncrowded Scottsdale and Paradise Valley aircraft storage alternative.",
    url: "/scottsdale-hangar-alternative/",
    alt: "Scottsdale private hangar alternative at Elevate Deer Valley Airport (KDVT)",
  }),
};

const ADVANTAGES = [
  "Discreet Northwest Airpark arrival separate from crowded public FBO corridors",
  "Fast Loop 101 and I-17 connectivity to Scottsdale, Paradise Valley, and North Phoenix",
  "Two parallel runways at KDVT with responsive tower sequencing and minimal hold-short times",
  "Private members' lounge, café & bar, and executive boardroom built strictly for members",
  "Large on-site Jet-A fuel farm with transparent tiered member rates",
  "Direct Operations coordination with Jonathan Tribble for aircraft staging and cars-to-the-wing",
];

export default function ScottsdaleAlternativePage() {
  const jsonLd = buildSubpageJsonLd({
    path: "/scottsdale-hangar-alternative/",
    pageName: "Scottsdale Hangar Alternative at Phoenix Deer Valley Airport (KDVT)",
    breadcrumbName: "Scottsdale Alternative",
    description:
      "Private luxury hangar membership at Deer Valley Airport (KDVT) serving Scottsdale, Paradise Valley, and North Phoenix aircraft owners.",
    serviceName: "Scottsdale & North Phoenix Private Hangar Membership",
    serviceDescription:
      "Private, invitation-based hangar storage, priority runway access, and on-site Jet-A at KDVT for Scottsdale and Paradise Valley owners.",
    primaryImagePath: "/assets/exterior-facade.webp",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <SubpageShell
        kicker="Scottsdale &amp; Paradise Valley Access"
        titleLine1="An uncrowded base"
        titleLine2="for Scottsdale flyers."
        lede="Minutes from Scottsdale and Paradise Valley via Loop 101 — private hangar membership, dual runways, and discreet arrivals at KDVT."
        breadcrumb="Scottsdale Alternative"
        sourcePath="/scottsdale-hangar-alternative/"
        defaultInterest="membership"
      >
        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Why Scottsdale &amp; Paradise Valley owners base at KDVT
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Owners flying out of Scottsdale Airport (KSDL) and central
              Phoenix often encounter multi-year hangar waitlists, busy FBO
              ramps, and congested departure windows. Located at{" "}
              {SITE.address.full} in the Northwest Airpark at Phoenix Deer
              Valley Airport (KDVT), Elevate offers a quiet, private alternative
              with quick Loop 101 access across North Phoenix, Scottsdale, and
              Paradise Valley.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              With two parallel runways, efficient tower operations, and no
              commercial airline bottlenecks, departing from KDVT keeps your
              schedule predictable year-round.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-5">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Key advantages over crowded public ramps
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              {ADVANTAGES.map((item) => (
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
              Private amenities built around principal &amp; crew time
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Inside{" "}
              <Link
                href="/facility/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                the Elevate facility
              </Link>
              , arrivals transition quietly through a separate reception into
              our members&apos; lounge, espresso café &amp; bar, and private
              boardroom — without crossing a public terminal lobby. Aircraft are
              fueled from our{" "}
              <Link
                href="/fuel-handling/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                on-site Jet-A farm
              </Link>{" "}
              and staged ahead of your departure window.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              Looking for full-time basing or seasonal winter storage? Explore{" "}
              <Link
                href="/membership/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                membership details
              </Link>
              , view{" "}
              <Link
                href="/transient-hangar/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                transient hangar availability
              </Link>
              , or{" "}
              <Link
                href="#inquire"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                request a private tour
              </Link>{" "}
              by calling{" "}
              <TrackedAnchor
                href={SITE.phoneHref}
                eventName="contact_click"
                eventParams={{
                  method: "phone",
                  location: "scottsdale_alt_body",
                }}
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                {SITE.phoneDashed}
              </TrackedAnchor>
              .
            </p>
          </section>
        </ScrollReveal>
      </SubpageShell>
    </>
  );
}

