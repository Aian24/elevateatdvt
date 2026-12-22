import Link from "next/link";
import { SITE } from "@/data/site";
import { RELATED_PAGES } from "@/data/pages";
import { TrackedAnchor } from "./TrackedAnchor";

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[#080807] text-white/75">
      <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24 py-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2">
          <div className="flex items-baseline gap-2.5">
            <span className="font-serif text-xl tracking-[0.2em] text-white">
              {SITE.shortName}
            </span>
            <span className="text-[10px] tracking-[0.38em] text-[#d4a24c] uppercase">
              {SITE.subLabel}
            </span>
          </div>
          <p className="text-xs tracking-[0.08em] text-white/72">
            {SITE.address.full} ·{" "}
            <TrackedAnchor
              href={SITE.phoneHref}
              eventParams={{
                method: "phone",
                contact_type: "phone",
                location: "footer",
              }}
              className="text-white/90 underline underline-offset-4 decoration-[#d4a24c]/60 hover:text-[#f2c977] transition-colors"
            >
              {SITE.phoneDashed}
            </TrackedAnchor>{" "}
            · Deer Valley Airport ({SITE.address.icao}) · elevateatdvt.com
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-7 gap-y-2"
        >
          {RELATED_PAGES.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-[11px] uppercase tracking-[0.2em] text-white/75 hover:text-[#d4a24c] transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
