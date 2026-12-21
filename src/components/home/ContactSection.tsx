"use client";

import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone } from "lucide-react";
import { SITE, TRUST_CHIPS } from "@/data/site";
import { RELATED_PAGES } from "@/data/pages";
import { trackGaEvent } from "@/lib/analytics";
import { RequestAccessForm } from "@/components/RequestAccessForm";
import {
  ScrollParallax,
  ScrollReveal,
  SectionFlybyJets,
} from "@/components/AirplaneAnimations";

export function ContactSection() {
  return (
    <section
      id="contact"
      aria-label="Request Access"
      className="relative bg-[#080807] py-20 sm:py-28 overflow-hidden"
    >
      <SectionFlybyJets variant="approach" />
      <div className="relative z-10 w-full px-6 sm:px-10 lg:px-16 xl:px-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
        {/* Left: Operations Details & Form */}
        <ScrollReveal className="lg:col-span-7 space-y-8">
          <div>
            <div className="font-mono text-[11px] uppercase tracking-[0.38em] text-[#d4a24c] mb-4">
              Private — By Invitation
            </div>
            <h2 className="font-serif font-normal text-4xl sm:text-5xl lg:text-6xl leading-[1.03] text-white">
              Request access to{" "}
              <span className="italic text-[#d4a24c]">Elevate</span>.
            </h2>
            <p className="mt-4 text-sm sm:text-base font-light leading-relaxed text-white/75 max-w-xl">
              Speak with our operations team about private hangar availability
              and membership at DVT.
            </p>
          </div>

          <ul
            className="flex flex-wrap gap-2.5"
            aria-label="Membership highlights"
          >
            {TRUST_CHIPS.map((chip) => (
              <li
                key={chip}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/85 border border-white/20 px-3.5 py-1.5 rounded-full"
              >
                {chip}
              </li>
            ))}
          </ul>

          {/* Direct Operations & Corrected Address (85027) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-2 border-y border-white/12">
            <div className="py-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/70 mb-2">
                {SITE.operationsRole}
              </div>
              <div className="font-serif text-2xl text-white">
                {SITE.operationsLead}
              </div>
              <a
                href={SITE.phoneHref}
                onClick={() =>
                  trackGaEvent("contact_click", {
                    method: "phone",
                    contact_type: "phone",
                    location: "contact_section",
                  })
                }
                className="mt-1 inline-flex items-center gap-2 font-mono text-sm tracking-[0.06em] text-[#d4a24c] underline underline-offset-4 decoration-[#d4a24c]/60 hover:text-[#f2c977] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{SITE.phoneDisplay}</span>
              </a>
            </div>

            <div className="py-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/70 mb-2">
                Find Us
              </div>
              <div className="font-serif text-2xl text-white">
                {SITE.address.street}
              </div>
              <a
                href={SITE.address.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() =>
                  trackGaEvent("contact_click", {
                    method: "maps",
                    contact_type: "maps",
                    location: "contact_section",
                  })
                }
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-light tracking-[0.06em] text-white/80 underline underline-offset-4 decoration-white/30 hover:text-[#f2c977] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#d4a24c]" />
                <span>
                  {SITE.address.city}, {SITE.address.state} {SITE.address.zip}
                </span>
              </a>
            </div>
          </div>

          {/* Form */}
          <RequestAccessForm
            defaultInterest="general"
            sourcePage="/"
            emailLocation="contact_section"
          />

          <nav
            aria-label="Explore Elevate"
            className="pt-4 flex flex-wrap gap-x-6 gap-y-2"
          >
            {RELATED_PAGES.filter(
              (p) => p.href !== "/" && p.href !== "/#contact"
            ).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/75 underline underline-offset-4 decoration-white/25 hover:text-[#d4a24c] hover:decoration-[#d4a24c] transition-colors"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </ScrollReveal>

        {/* Right: Exterior Architectural Facade */}
        <ScrollParallax
          offset={26}
          className="lg:col-span-5 w-full"
          innerClassName="w-full flex justify-center"
        >
          <div className="relative w-full max-w-[480px] aspect-[3/4] rounded-sm overflow-hidden border border-[#d4a24c]/25 shadow-[0_40px_100px_rgba(0,0,0,0.75)]">
            <Image
              src="/assets/exterior-facade.webp"
              alt="Elevate at DVT private hangar exterior at Deer Valley Airport"
              fill
              sizes="(max-width: 1024px) 100vw, 480px"
              className="object-cover object-[center_30%]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#080807]/95 via-[#080807]/45 to-transparent" />
            <div className="absolute left-6 bottom-6 right-6 flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-[0.22em] text-white">
                The Facility · Deer Valley
              </span>
              <span className="font-mono text-[11px] text-[#f2c977]">
                AZ {SITE.address.zip}
              </span>
            </div>
          </div>
        </ScrollParallax>
      </div>
    </section>
  );
}
