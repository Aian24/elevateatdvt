"use client";

import { useEffect, useId, useRef, useState } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { SITE } from "@/data/site";
import { ProtectedEmail } from "@/components/ProtectedEmail";
import {
  fetchChallengeToken,
  getInterestPlaceholder,
  INQUIRY_INTERESTS,
  type InquiryInterestId,
  recordLandingContext,
  submitInquiry,
} from "@/lib/inquire";
import { JetIcon } from "@/components/AirplaneAnimations";

interface RequestAccessFormProps {
  defaultInterest?: InquiryInterestId;
  sourcePage?: string;
  showEmailLink?: boolean;
  emailLocation?: string;
  className?: string;
}

export function RequestAccessForm({
  defaultInterest = "general",
  sourcePage,
  showEmailLink = true,
  emailLocation = "contact_section",
  className = "max-w-2xl",
}: RequestAccessFormProps) {
  const uid = useId();
  const startedAtRef = useRef<number>(0);
  const tokenRef = useRef<string>("");
  const tokenPromiseRef = useRef<Promise<string> | null>(null);
  const sourcePageRef = useRef<string>(sourcePage || "/");
  const landingPageRef = useRef<string>(sourcePage || "/");
  const [interest, setInterest] = useState<InquiryInterestId>(defaultInterest);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [honeypotAlt, setHoneypotAlt] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "ok" | "err">(
    "idle"
  );
  const [feedback, setFeedback] = useState("");

  useEffect(() => {
    startedAtRef.current = Math.floor(Date.now() / 1000);
    const ctx = recordLandingContext();
    sourcePageRef.current = sourcePage || ctx.currentPath;
    landingPageRef.current = ctx.landingPage;
    let active = true;
    const p = fetchChallengeToken().then((t) => {
      if (active && t) tokenRef.current = t;
      return t;
    });
    tokenPromiseRef.current = p;
    return () => {
      active = false;
    };
  }, [sourcePage]);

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
      const token =
        tokenRef.current ||
        (tokenPromiseRef.current ? await tokenPromiseRef.current : "") ||
        (await fetchChallengeToken());
      await submitInquiry({
        name,
        email,
        phone,
        notes,
        interest,
        sourcePage: sourcePageRef.current,
        landingPage: landingPageRef.current,
        honeypot,
        honeypotAlt,
        startedAt: startedAtRef.current,
        token,
      });

      setStatus("ok");
      setFeedback("Thank you — our operations team will be in touch.");
      setName("");
      setEmail("");
      setPhone("");
      setNotes("");
      startedAtRef.current = Math.floor(Date.now() / 1000);
      tokenRef.current = "";
      tokenPromiseRef.current = fetchChallengeToken().then((t) => {
        if (t) tokenRef.current = t;
        return t;
      });
    } catch {
      setStatus("err");
      setFeedback(
        `Couldn't send just now. Please call ${SITE.phoneDashed} or use the email link below.`
      );
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      noValidate
      className={`${className} space-y-4 text-left`}
    >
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
        <label>
          Business URL
          <input
            type="text"
            name="website_url"
            tabIndex={-1}
            autoComplete="off"
            value={honeypotAlt}
            onChange={(e) => setHoneypotAlt(e.target.value)}
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
        <span>Inquiry focus</span>
        <select
          id={`${uid}-interest`}
          name="interest"
          value={interest}
          onChange={(e) => setInterest(e.target.value as InquiryInterestId)}
          className="bg-[#11100d] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white outline-none transition-colors cursor-pointer"
        >
          {INQUIRY_INTERESTS.map((opt) => (
            <option
              key={opt.id}
              value={opt.id}
              className="bg-[#080807] text-white"
            >
              {opt.label}
            </option>
          ))}
        </select>
      </label>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
          <span>Name</span>
          <input
            id={`${uid}-name`}
            name="name"
            type="text"
            required
            maxLength={120}
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/60 outline-none transition-colors"
          />
        </label>

        <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
          <span>Email</span>
          <input
            id={`${uid}-email`}
            name="email"
            type="email"
            required
            maxLength={180}
            placeholder="you@company.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/60 outline-none transition-colors"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
        <span>Phone</span>
        <input
          id={`${uid}-phone`}
          name="phone"
          type="tel"
          maxLength={40}
          placeholder="Optional"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/60 outline-none transition-colors"
        />
      </label>

      <label className="flex flex-col gap-1.5 font-mono text-[10px] uppercase tracking-[0.22em] text-white/75">
        <span>Notes</span>
        <textarea
          id={`${uid}-notes`}
          name="notes"
          maxLength={4000}
          rows={3}
          placeholder={getInterestPlaceholder(interest)}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="bg-white/[0.04] border border-white/20 focus:border-[#d4a24c] rounded-sm px-4 py-3 text-sm font-sans font-light text-white placeholder:text-white/60 outline-none transition-colors resize-y"
        />
      </label>

      <div className="flex flex-wrap items-center gap-6 pt-1">
        <button
          type="submit"
          disabled={status === "sending"}
          className="inline-flex items-center gap-2.5 bg-[#d4a24c] hover:bg-[#f2c977] disabled:opacity-60 text-[#080807] text-xs font-semibold uppercase tracking-[0.22em] px-8 py-4 rounded-sm transition-colors cursor-pointer"
        >
          <span>{status === "sending" ? "Sending…" : "Request access"}</span>
          <JetIcon className="w-3.5 h-3.5" rotation={45} />
        </button>

        {showEmailLink && (
          <ProtectedEmail
            location={emailLocation}
            showIcon
            fallbackText="Email Operations"
            className="inline-flex items-center gap-2 text-xs tracking-[0.08em] text-white/80 underline underline-offset-4 decoration-white/30 hover:text-[#f2c977] transition-colors"
          />
        )}
      </div>

      {feedback && (
        <div
          aria-live="polite"
          className={`flex items-center gap-2 text-xs tracking-wide ${status === "ok"
              ? "text-[#9dbe88]"
              : status === "err"
                ? "text-[#e09383]"
                : "text-white/80"
            }`}
        >
          {status === "ok" && <CheckCircle2 className="w-4 h-4 shrink-0" />}
          {status === "err" && <AlertCircle className="w-4 h-4 shrink-0" />}
          <span>{feedback}</span>
        </div>
      )}
    </form>
  );
}

