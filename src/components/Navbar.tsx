"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, Phone, X } from "lucide-react";
import { NAV_ITEMS, SITE } from "@/data/site";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/" || pathname === "";
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("top");

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 40);

      if (!isHome) return;
      const sections = ["top", "experience", "facility", "radar", "contact"];
      const anchorY = window.innerHeight * 0.38;
      let current = "top";
      for (const id of sections) {
        const el = document.getElementById(id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= anchorY) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [isHome]);

  const isNavItemActive = (href: string, isHomeAnchor: boolean) => {
    if (isHome) {
      if (href === "/#experience" && activeSection === "experience") return true;
      if (href === "/facility/" && activeSection === "facility") return true;
      if (href === "/#radar" && activeSection === "radar") return true;
      return false;
    }
    if (!isHomeAnchor) {
      return pathname?.replace(/\/$/, "") === href.replace(/\/$/, "");
    }
    return false;
  };

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? "bg-[#080807]/92 backdrop-blur-md border-white/10 py-3.5"
            : "bg-gradient-to-b from-[#080807]/85 to-transparent border-transparent py-5"
        }`}
      >
        <div className="w-full px-6 sm:px-10 lg:px-16 xl:px-24 flex items-center justify-between gap-4">
          {/* Pure Typographic Logo (no icon) */}
          <Link
            href="/"
            className="group flex items-baseline gap-2.5 focus-visible:outline-none"
            aria-label="Elevate at DVT home"
          >
            <span className="font-serif text-2xl sm:text-[27px] font-medium tracking-[0.22em] text-white group-hover:text-[#f2c977] transition-colors">
              {SITE.shortName}
            </span>
            <span className="text-[10px] font-medium tracking-[0.42em] text-[#d4a24c] uppercase">
              {SITE.subLabel}
            </span>
          </Link>

          <nav
            aria-label="Primary"
            className="hidden lg:flex items-center gap-8"
          >
            {NAV_ITEMS.map((item) => {
              const active = isNavItemActive(item.href, item.isHomeAnchor);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`relative py-1.5 text-[11px] uppercase tracking-[0.24em] transition-colors ${
                    active
                      ? "text-[#f2c977] font-semibold"
                      : "text-white/75 hover:text-[#f2c977] font-normal"
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <motion.span
                      layoutId="navActiveUnderline"
                      transition={{ type: "spring", stiffness: 360, damping: 30 }}
                      className="absolute left-0 right-0 -bottom-0.5 h-[2px] bg-[#d4a24c] rounded-full shadow-[0_0_8px_rgba(212,162,76,0.85)]"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4 sm:gap-6">
            <a
              href={SITE.phoneHref}
              className="hidden sm:inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] text-white/80 hover:text-[#f2c977] transition-colors"
              aria-label={`Call ${SITE.phoneDashed}`}
            >
              <Phone className="w-3.5 h-3.5 text-[#d4a24c]" />
              <span>{SITE.phoneDisplay}</span>
            </a>

            <Link
              href="/#contact"
              className={`hidden sm:inline-flex items-center justify-center text-[11px] font-semibold uppercase tracking-[0.2em] px-5 py-2.5 rounded-sm transition-all ${
                isHome && activeSection === "contact"
                  ? "bg-[#f2c977] text-[#080807] ring-2 ring-[#d4a24c]/60 shadow-[0_0_20px_rgba(212,162,76,0.45)]"
                  : "bg-[#d4a24c] hover:bg-[#f2c977] text-[#080807]"
              }`}
            >
              Request access
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="lg:hidden p-2 text-white/85 hover:text-[#d4a24c] border border-white/15 rounded-sm cursor-pointer"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.22 }}
            className="fixed inset-x-0 top-[68px] z-30 bg-[#080807]/96 backdrop-blur-xl border-b border-white/10 lg:hidden"
          >
            <nav
              aria-label="Mobile navigation"
              className="flex flex-col px-6 py-6 gap-4"
            >
              {NAV_ITEMS.map((item) => {
                const active = isNavItemActive(item.href, item.isHomeAnchor);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`text-xs uppercase tracking-[0.24em] py-2 border-b border-white/10 flex items-center justify-between ${
                      active
                        ? "text-[#f2c977] font-semibold"
                        : "text-white/80 hover:text-[#d4a24c]"
                    }`}
                  >
                    <span>{item.label}</span>
                    {active && (
                      <span className="w-2 h-2 rounded-full bg-[#d4a24c]" />
                    )}
                  </Link>
                );
              })}
              <div className="pt-2 flex flex-col gap-3">
                <a
                  href={SITE.phoneHref}
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center gap-2 font-mono text-xs tracking-[0.16em] text-[#d4a24c]"
                >
                  <Phone className="w-3.5 h-3.5" />
                  <span>{SITE.phoneDisplay}</span>
                </a>
                <Link
                  href="/#contact"
                  onClick={() => setMobileOpen(false)}
                  className="inline-flex items-center justify-center bg-[#d4a24c] text-[#080807] text-xs font-semibold uppercase tracking-[0.2em] px-4 py-3 rounded-sm"
                >
                  Request access
                </Link>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
