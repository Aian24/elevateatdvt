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
  title: "Private Hangar Membership at KDVT — Phoenix & Scottsdale",
  description:
    "Invitation-based hangar membership at Deer Valley Airport (KDVT) in Phoenix, AZ 85027. Based and transient storage, lounge, and priority handling.",
  alternates: {
    canonical: "/membership/",
    languages: {
      "en-US": "/membership/",
      "x-default": "/membership/",
    },
  },
  ...buildSocialMetadata({
    title: "Private Hangar Membership at KDVT | Elevate at DVT",
    description:
      "Invitation-based hangar membership at Deer Valley Airport (KDVT) in Phoenix, AZ 85027. Based and transient storage, lounge, and priority handling.",
    url: "/membership/",
    alt: "Private hangar membership at Elevate at DVT",
  }),
};

const MEMBERSHIP_INCLUDES = [
  "Access to Elevate’s private hangar environment at KDVT",
  "Coordination for discreet arrivals and departures",
  "Use of lounge, café, and boardroom amenities",
  "Priority runway access culture with expedited handling",
  "Competitive on-site Jet-A options with transparent pricing",
  "Direct operations contact for scheduling and special requests",
];

export default function MembershipPage() {
  const jsonLd = buildSubpageJsonLd({
    path: "/membership/",
    pageName: "Private Hangar Membership at Elevate DVT",
    breadcrumbName: "Membership",
    description:
      "Invitation-based private hangar membership at Phoenix Deer Valley Airport (KDVT) for based and transient aircraft.",
    serviceName: "Private Hangar Membership",
    serviceDescription:
      "Invitation-based hangar membership with dedicated access, priority handling, and refined amenities.",
    primaryImagePath: "/assets/scene-05-hangar.webp",
  });

  return (
    <>
      <JsonLd data={jsonLd} />
      <SubpageShell
        kicker="Membership"
        titleLine1="Private membership."
        titleLine2="By invitation."
        lede="Dedicated hangar access, refined amenities, and personalized operations for owners who value privacy and time."
        breadcrumb="Membership"
      >
        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Private membership, by invitation
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Elevate membership is designed around one idea: your aircraft, your
              schedule, and your privacy. Members receive dedicated hangar access,
              priority handling culture, and a private facility experience at Deer
              Valley Airport.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-5">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              What membership typically includes
            </h2>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-left">
              {MEMBERSHIP_INCLUDES.map((item) => (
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
              How access works
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Because Elevate is private, availability and membership fit are
              reviewed individually. Operations evaluates aircraft profile,
              timing, and hangar requirements before confirming access.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              Most conversations begin with a short inquiry covering aircraft
              type, preferred timing, and whether you need overnight storage,
              based hangar space, or flexible transient support.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Is Elevate right for you?
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              If you want a public FBO counter experience, Elevate is not the
              model. If you want a quieter, invitation-based hangar home with
              refined amenities and predictable handling at{" "}
              <Link
                href="/facility/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                Deer Valley Airport
              </Link>
              , it is built for exactly that.
            </p>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-5">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Based hangar &amp; seasonal transient options
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div className="p-5 rounded-sm border border-white/15 bg-[#11100d] space-y-2">
                <h3 className="font-serif text-xl text-white">
                  Based aircraft owners
                </h3>
                <p className="text-sm font-light leading-relaxed text-white/75">
                  Dedicated private hangar storage in North Phoenix ({SITE.address.zip}) with consistent line service, priority runway access culture, and full lounge and boardroom privileges for principals and flight crews.
                </p>
              </div>
              <div className="p-5 rounded-sm border border-white/15 bg-[#11100d] space-y-2">
                <h3 className="font-serif text-xl text-white">
                  Seasonal &amp; transient stays
                </h3>
                <p className="text-sm font-light leading-relaxed text-white/75">
                  Overnight and winter seasonal hangar accommodations for visiting jet and turboprop operators flying into Phoenix and Scottsdale, complete with cars-to-the-wing arrivals and on-site Jet-A.
                </p>
              </div>
            </div>
          </section>
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              What sets Elevate apart from a traditional FBO
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Traditional FBOs at busy airports serve hundreds of transient aircraft
              per day. Elevate serves a private membership community. The
              difference shows in every interaction: no shared lobbies, no counter
              queues, no anonymous handling. Your aircraft is stored, staged, and
              fueled by a team that knows your preferences.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              Members also benefit from{" "}
              <Link
                href="/fuel-handling/"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                transparent Jet-A pricing
              </Link>{" "}
              and expedited runway access that larger facilities cannot
              consistently deliver.
            </p>
            <p className="font-light text-base leading-relaxed text-white/78">
              <Link
                href="#inquire"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                Request membership access
              </Link>
              , email{" "}
              <TrackedAnchor
                href={`mailto:${SITE.email}`}
                eventName="contact_click"
                eventParams={{ method: "email", location: "membership_body" }}
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                {SITE.email}
              </TrackedAnchor>
              , or call{" "}
              <TrackedAnchor
                href={SITE.phoneHref}
                eventName="contact_click"
                eventParams={{ method: "phone", location: "membership_body" }}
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

