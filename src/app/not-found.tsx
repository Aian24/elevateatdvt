import Link from "next/link";
import { ArrowLeft, Compass, Phone } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { RELATED_PAGES } from "@/data/pages";
import { SITE } from "@/data/site";
import { TrackedAnchor } from "@/components/TrackedAnchor";

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col bg-[#080807] text-white">
      <Navbar />

      <main
        id="main-content"
        className="flex-1 flex items-center justify-center px-6 sm:px-10 lg:px-16 pt-28 pb-20"
      >
        <div className="max-w-2xl w-full text-center space-y-7">
          <div className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.28em] text-[#d4a24c] border border-[#d4a24c]/35 bg-[#11100d] px-4 py-1.5 rounded-sm">
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Off Course · Error 404</span>
          </div>

          <h1 className="font-serif font-normal text-4xl sm:text-6xl leading-[1.06] tracking-tight text-white">
            Flight plan <span className="italic text-[#d4a24c]">not found</span>.
          </h1>

          <p className="text-sm sm:text-base font-light leading-relaxed text-white/75 max-w-lg mx-auto">
            The page you requested may have moved or no longer exists. Return to
            Elevate at DVT below or contact Operations directly at{" "}
            {SITE.address.icao}.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-[#d4a24c] hover:bg-[#f2c977] text-[#080807] text-xs font-semibold uppercase tracking-[0.2em] px-6 py-3.5 rounded-sm transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Return Home</span>
            </Link>

            <TrackedAnchor
              href={SITE.phoneHref}
              eventParams={{
                method: "phone",
                contact_type: "phone",
                location: "not_found",
              }}
              className="inline-flex items-center gap-2 border border-white/25 hover:border-[#d4a24c] px-5 py-3.5 font-mono text-xs tracking-[0.16em] text-white rounded-sm transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-[#d4a24c]" aria-hidden="true" />
              <span>Call {SITE.phoneDashed}</span>
            </TrackedAnchor>
          </div>

          <nav
            aria-label="Popular pages"
            className="pt-6 border-t border-white/10 flex flex-wrap justify-center gap-2.5"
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
        </div>
      </main>

      <Footer />
    </div>
  );
}

