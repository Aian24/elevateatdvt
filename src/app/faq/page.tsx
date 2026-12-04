import type { Metadata } from "next";
import Link from "next/link";
import { buildFaqJsonLd, FAQ_ITEMS } from "@/data/pages";
import { SITE } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import { SubpageShell } from "@/components/SubpageShell";
import { FaqAccordion } from "@/components/FaqAccordion";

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
  openGraph: {
    title: "FAQ — Private Hangar at Deer Valley Airport | Elevate at DVT",
    description:
      "Answers about Elevate at DVT membership, location, Jet-A fuel, amenities, and how to request private hangar access at Deer Valley Airport (KDVT).",
    url: "/faq/",
    images: [{ url: "/assets/exterior-facade.jpg" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "FAQ — Private Hangar at Deer Valley Airport | Elevate at DVT",
    description:
      "Answers about Elevate at DVT membership, location, Jet-A fuel, amenities, and how to request private hangar access at Deer Valley Airport (KDVT).",
  },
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
        <FaqAccordion items={FAQ_ITEMS} />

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
            <a
              href={SITE.phoneHref}
              className="text-[#d4a24c] underline underline-offset-4 hover:text-[#f2c977]"
            >
              {SITE.phoneDashed}
            </a>
            .
          </p>
        </section>
      </SubpageShell>
    </>
  );
}

