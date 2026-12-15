import Link from "next/link";
import { Phone } from "lucide-react";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";
import {
  AirplaneScrollbar,
  HeroFlightPath,
  ScrollParallax,
  ScrollReveal,
  ScrollToTopJet,
  SectionFlightDivider,
  SectionFlybyJets,
} from "./AirplaneAnimations";
import { RELATED_PAGES } from "@/data/pages";
import { SITE } from "@/data/site";
import type { InquiryInterestId } from "@/lib/inquire";
import { RequestAccessForm } from "./RequestAccessForm";
import { TrackedAnchor } from "./TrackedAnchor";

interface SubpageShellProps {
  kicker?: string;
  titleLine1: string;
  titleLine2?: string;
  lede: string;
  breadcrumb?: string;
  sourcePath?: string;
  defaultInterest?: InquiryInterestId;
  children: React.ReactNode;
}

function inferSubpageContext(breadcrumb?: string): {
  sourcePath: string;
  sourceKey: string;
  defaultInterest: InquiryInterestId;
} {
  const b = (breadcrumb || "").toLowerCase();
  if (b.includes("facility")) {
    return {
      sourcePath: "/facility/",
      sourceKey: "facility",
      defaultInterest: "facility",
    };
  }
  if (b.includes("membership")) {
    return {
      sourcePath: "/membership/",
      sourceKey: "membership",
      defaultInterest: "membership",
    };
  }
  if (b.includes("fuel")) {
    return {
      sourcePath: "/fuel-handling/",
      sourceKey: "fuel_handling",
      defaultInterest: "fuel",
    };
  }
  if (b.includes("scottsdale")) {
    return {
      sourcePath: "/scottsdale-hangar-alternative/",
      sourceKey: "scottsdale_alternative",
      defaultInterest: "membership",
    };
  }
  if (b.includes("transient")) {
    return {
      sourcePath: "/transient-hangar/",
      sourceKey: "transient_hangar",
      defaultInterest: "facility",
    };
  }
  if (b.includes("faq")) {
    return {
      sourcePath: "/faq/",
      sourceKey: "faq",
      defaultInterest: "general",
    };
  }
  return {
    sourcePath: "/",
    sourceKey: "subpage",
    defaultInterest: "general",
  };
}

export function SubpageShell({
  titleLine1,
  titleLine2,
  lede,
  breadcrumb,
  sourcePath,
  defaultInterest,
  children,
}: SubpageShellProps) {
  const inferred = inferSubpageContext(breadcrumb);
  const resolvedSource = sourcePath || inferred.sourcePath;
  const resolvedInterest = defaultInterest || inferred.defaultInterest;
  const locationKey = `${inferred.sourceKey}_cta`;

  return (
    <div className="min-h-screen flex flex-col bg-[#080807] text-white">
      <AirplaneScrollbar />
      <ScrollToTopJet />
      <Navbar />

      <main id="main-content" className="flex-1 pt-20">
        <section className="relative overflow-hidden py-16 sm:py-24">
          <HeroFlightPath className="absolute inset-0 opacity-85" />
          <div
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_0%,rgba(212,162,76,0.14),transparent_70%)]"
            aria-hidden="true"
          />

          <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24">
            <ScrollParallax offset={14} className="max-w-4xl mx-auto text-center">
              <h1 className="font-serif font-normal text-4xl sm:text-6xl lg:text-7xl leading-[1.04] tracking-tight text-white mb-6">
                {titleLine1}
                {titleLine2 && (
                  <>
                    <br />
                    <span className="italic text-[#d4a24c]">{titleLine2}</span>
                  </>
                )}
              </h1>
              <p className="font-light text-base sm:text-xl leading-relaxed text-white/75 max-w-2xl mx-auto">
                {lede}
              </p>
            </ScrollParallax>
          </div>
        </section>

        <SectionFlightDivider label={breadcrumb} />

        <article className="relative overflow-hidden w-full px-6 sm:px-10 lg:px-16 xl:px-24 py-14 sm:py-20">
          <SectionFlybyJets variant="ascend" />

          <div className="relative z-10 max-w-4xl mx-auto space-y-12 text-center">
            {children}

            <ScrollReveal>
              <section
                id="inquire"
                aria-label="Request Access"
                className="mt-14 rounded-sm border border-[#d4a24c]/35 bg-[#11100d] p-7 sm:p-10 flex flex-col items-center text-center gap-6"
              >
                <div>
                  <p className="font-mono text-[10px] uppercase tracking-[0.28em] text-[#d4a24c] mb-2">
                    Private — By Invitation
                  </p>
                  <h2 className="font-serif text-3xl sm:text-4xl font-normal text-white">
                    Speak with Operations at KDVT
                  </h2>
                  <p className="text-sm font-light text-white/70 mt-1.5">
                    {SITE.operationsLead} — {SITE.address.full}
                  </p>
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 shrink-0">
                  <TrackedAnchor
                    href={SITE.phoneHref}
                    eventParams={{
                      contact_type: "phone",
                      method: "phone",
                      location: locationKey,
                    }}
                    className="inline-flex items-center gap-2 border border-white/25 hover:border-[#d4a24c] px-5 py-3 font-mono text-xs tracking-[0.16em] text-white rounded-sm transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#d4a24c]" />
                    <span>Call {SITE.phoneDashed}</span>
                  </TrackedAnchor>
                  <TrackedAnchor
                    href={SITE.address.mapsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    eventParams={{
                      contact_type: "maps",
                      method: "maps",
                      location: locationKey,
                    }}
                    className="inline-flex items-center gap-2 border border-white/20 hover:border-[#d4a24c] px-5 py-3 font-mono text-xs tracking-[0.16em] text-white/80 hover:text-[#f2c977] rounded-sm transition-colors"
                  >
                    <span>Directions (AZ {SITE.address.zip})</span>
                  </TrackedAnchor>
                </div>

                <div className="w-full max-w-xl pt-6 border-t border-white/10">
                  <RequestAccessForm
                    defaultInterest={resolvedInterest}
                    sourcePage={resolvedSource}
                    emailLocation={locationKey}
                    className="w-full"
                  />
                </div>
              </section>
            </ScrollReveal>

            <ScrollReveal>
              <nav
                aria-label="Related pages"
                className="pt-4 flex flex-wrap justify-center gap-2.5"
              >
                {RELATED_PAGES.map((item) => (
                  <Link
                    key={item.href}
                    href={item.href}
                    className="font-mono text-[11px] uppercase tracking-[0.16em] border border-white/18 hover:border-[#d4a24c] hover:text-[#f2c977] px-4 py-2 rounded-full text-white/75 transition-colors"
                  >
                    {item.label}
                  </Link>
                ))}
              </nav>
            </ScrollReveal>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
