"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin, Phone, Mail, CheckCircle2, AlertCircle } from "lucide-react";
import { SITE, TRUST_CHIPS } from "@/data/site";
import { RELATED_PAGES } from "@/data/pages";
import { trackGaEvent } from "@/lib/analytics";
import {
  JetIcon,
  ScrollParallax,
  ScrollReveal,
  SectionFlybyJets,
} from "@/components/AirplaneAnimations";

export function ContactSection() {
  const startedAtRef = useRef<number>(0);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    startedAtRef.current = Math.floor(Date.now() / 1000);
  }, []);

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setStatus("err");
      setFeedback("Please add your name and email.");
      return;
    }

    setStatus("sending");
    setFeedback("Sending…");

    try {
      const payload = JSON.stringify({
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        company_url: honeypot,
        form_started: startedAtRef.current,
      });

      let res = await fetch("/api/inquire/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: payload,
      });

      if (res.status === 404 || res.status === 405) {
        res = await fetch("/inquire.php", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
          body: payload,
        });
      }

      const json = (await res.json().catch(() => ({ ok: false }))) as {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        throw new Error(json.error || "Send failed");
      }

      setStatus("ok");
      setFeedback("Thank you — our operations team will be in touch.");
      trackGaEvent("generate_lead", {
        form_name: "request_access",
        method: "website_form",
      });
      setName("");
      setEmail("");
      setPhone("");
      setNotes("");
      startedAtRef.current = Math.floor(Date.now() / 1000);
    } catch {
      setStatus("err");
      setFeedback(
        `Couldn't send just now. Email ${SITE.email} or call ${SITE.phoneDashed}.`
      );
    }
  };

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

          <div
            className="flex flex-wrap gap-2.5"
            aria-label="Membership highlights"
          >
            {TRUST_CHIPS.map((chip) => (
              <span
                key={chip}
                className="font-mono text-[11px] uppercase tracking-[0.14em] text-white/80 border border-white/18 px-3.5 py-1.5 rounded-full"
              >
                {chip}
              </span>
            ))}
          </div>

          {/* Direct Operations & Corrected Address (85027) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 py-2 border-y border-white/12">
            <div className="py-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/50 mb-2">
                {SITE.operationsRole}
              </div>
              <div className="font-serif text-2xl text-white">
                {SITE.operationsLead}
              </div>
              <a
                href={SITE.phoneHref}
                onClick={() =>
                  trackGaEvent("contact_click", {
                    contact_type: "phone",
                    location: "contact_section",
                  })
                }
                className="mt-1 inline-flex items-center gap-2 font-mono text-sm tracking-[0.06em] text-[#d4a24c] hover:text-[#f2c977] transition-colors"
              >
                <Phone className="w-3.5 h-3.5" />
                <span>{SITE.phoneDisplay}</span>
              </a>
            </div>

            <div className="py-3">
              <div className="font-mono text-[10px] uppercase tracking-[0.28em] text-white/50 mb-2">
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
                    contact_type: "maps",
                    location: "contact_section",
                  })
                }
                className="mt-1 inline-flex items-center gap-1.5 text-sm font-light tracking-[0.06em] text-white/75 hover:text-[#f2c977] transition-colors"
              >
                <MapPin className="w-3.5 h-3.5 text-[#d4a24c]" />
                <span>
                  {SITE.address.city}, {SITE.address.state} {SITE.address.zip}
                </span>
              </a>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={onSubmit} noValidate className="max-w-2xl space-y-4">
            <div className="sr-only" aria-hidden="true">
              <label>
                Company website
                <input
                  type="text"
                  name="company_url"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">
                <span>Name</span>
                <input
                  id="inq-name"
                  name="name"
                  type="text"
                  required
                  maxLength={120}
                  placeholder="Full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/30 outline-none transition-colors"
                />
              </label>

              <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">
                <span>Email</span>
                <input
                  id="inq-email"
                  name="email"
                  type="email"
                  required
                  maxLength={180}
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/30 outline-none transition-colors"
                />
              </label>
            </div>

            <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">
              <span>Phone</span>
              <input
                id="inq-phone"
                name="phone"
                type="tel"
                maxLength={40}
                placeholder="Optional"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/30 outline-none transition-colors"
              />
            </label>

            <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/60">
              <span>Notes</span>
              <textarea
                id="inq-notes"
                name="notes"
                maxLength={4000}
                rows={3}
                placeholder="Aircraft, timing, or membership questions"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/30 outline-none transition-colors resize-y"
              />
            </label>

            <div className="flex flex-wrap items-center gap-6 pt-1">
              <button
                type="submit"
                disabled={status === "sending"}
                className="inline-flex items-center gap-2.5 bg-[#d4a24c] hover:bg-[#f2c977] disabled:opacity-60 text-[#080807] text-xs font-semibold uppercase tracking-[0.22em] px-8 py-4 rounded-sm transition-colors cursor-pointer"
              >
                <span>
                  {status === "sending" ? "Sending…" : "Request access"}
                </span>
                <JetIcon className="w-3.5 h-3.5" rotation={45} />
              </button>

              <a
                href={`mailto:${SITE.email}`}
                onClick={() =>
                  trackGaEvent("contact_click", {
                    contact_type: "email",
                    location: "contact_section",
                  })
                }
                className="inline-flex items-center gap-2 text-xs tracking-[0.08em] text-white/65 hover:text-[#f2c977] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#d4a24c]" />
                <span>{SITE.email}</span>
              </a>
            </div>

            {feedback && (
              <div
                aria-live="polite"
                className={`flex items-center gap-2 text-xs tracking-wide ${status === "ok"
                    ? "text-[#9dbe88]"
                    : status === "err"
                      ? "text-[#e09383]"
                      : "text-white/65"
                  }`}
              >
                {status === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                {status === "err" && <AlertCircle className="w-4 h-4 shrink-0" />}
                <span>{feedback}</span>
              </div>
            )}
          </form>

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
                className="font-mono text-[11px] uppercase tracking-[0.18em] text-white/55 hover:text-[#d4a24c] transition-colors"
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
            <div className="absolute inset-0 bg-gradient-to-t from-[#080807]/85 via-transparent to-transparent" />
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
