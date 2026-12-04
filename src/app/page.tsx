import type { Metadata } from "next";
import { buildHomeJsonLd, SITE } from "@/data/site";
import { JsonLd } from "@/components/JsonLd";
import {
  AirplaneScrollbar,
  ScrollToTopJet,
  SectionFlightDivider,
} from "@/components/AirplaneAnimations";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/home/HeroSection";
import { ExperienceShowcase } from "@/components/home/ExperienceShowcase";
import { FacilityGallery } from "@/components/home/FacilityGallery";
import { RadarSection } from "@/components/home/RadarSection";
import { ContactSection } from "@/components/home/ContactSection";

export const metadata: Metadata = {
  title: "Elevate at DVT — Private Luxury Hangar at Deer Valley Airport",
  description:
    "The premier luxury hangar at Deer Valley Airport (KDVT). Discreet, sophisticated private aviation with priority runway access, competitive fuel pricing, and full service.",
  alternates: {
    canonical: "/",
    languages: {
      "en-US": "/",
      "x-default": "/",
    },
  },
  other: {
    "geo.region": "US-AZ",
    "geo.placename": "Phoenix, Arizona",
    "geo.position": `${SITE.address.lat};${SITE.address.lon}`,
    ICBM: `${SITE.address.lat}, ${SITE.address.lon}`,
  },
};

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080807] text-white">
      <JsonLd data={buildHomeJsonLd()} />
      <AirplaneScrollbar />
      <ScrollToTopJet />
      <Navbar />

      <main id="main-content" className="flex-1">
        <HeroSection />
        <SectionFlightDivider label="Experience" />
        <ExperienceShowcase />
        <SectionFlightDivider label="The Facility" />
        <FacilityGallery />
        <SectionFlightDivider label="KDVT Airspace" />
        <RadarSection />
        <SectionFlightDivider label="Request Access" />
        <ContactSection />
      </main>

      <Footer />
    </div>
  );
}
