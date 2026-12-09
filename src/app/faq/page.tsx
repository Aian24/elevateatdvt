import type { Metadata } from "next";
import Link from "next/link";
import { buildFaqJsonLd, buildSocialMetadata, FAQ_ITEMS } from "@/data/pages";
import { SITE } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/SubpageShell";
import { TrackedAnchor } from "@/components/TrackedAnchor";
import { FaqAccordion } from "@/components/FaqAccordion";
import { ScrollReveal } from "@/components/AirplaneAnimations";

export const metadata: Metadata = {
  title: "FAQ — Private Hangar at Deer Valley Airport",
  description:
    "Answers about Elevate at DVT membership, location, Jet-A fuel, amenities, and how to request private hangar access at Deer Valley Airport (KDVT).",
  alternates: {
    canonical: "/faq/",
    languages: {
      "en-US": "/faq/",
      "x-default": "/faq/",
    },
  },
  ...buildSocialMetadata({
    title: "FAQ — Private Hangar at Deer Valley Airport | Elevate at DVT",
    description:
      "Answers about Elevate at DVT membership, location, Jet-A fuel, amenities, and how to request private hangar access at Deer Valley Airport (KDVT).",
    url: "/faq/",
    alt: "Frequently asked questions about Elevate at DVT",
  }),
};

export default function FaqPage() {
  return (
    <>
      <JsonLd data={buildFaqJsonLd()} />
      <SubpageShell
        kicker="FAQ"
        titleLine1="Questions,"
        titleLine2="answered."
        lede="Clear answers about location, membership, fuel, handling, and how to request access to Elevate."
        breadcrumb="FAQ"
      >
        <ScrollReveal>
          <FaqAccordion items={FAQ_ITEMS} />
        </ScrollReveal>

        <ScrollReveal>
          <section className="space-y-3 pt-4">
            <h2 className="font-serif font-light text-3xl sm:text-4xl text-white">
              Still have questions?
            </h2>
            <p className="font-light text-base leading-relaxed text-white/78">
              Speak with Operations for hangar availability, aircraft fit, or trip
              support.{" "}
              <Link
                href="/#contact"
                className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
              >
                Request access
              </Link>{" "}
              or call{" "}
              <TrackedAnchor
                href={SITE.phoneHref}
                eventName="contact_click"
                eventParams={{ method: "phone", location: "faq_body" }}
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

