import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

interface InquirePayload {
  name?: string;
  email?: string;
  phone?: string;
  notes?: string;
  interest?: string;
  source_page?: string;
  landing_page?: string;
  company_url?: string;
  form_started?: number;
}

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  from_name: string;
}

const INQUIRY_TO = process.env.INQUIRE_TO_EMAIL || "jonathant@elevateatdvt.com";
const RATE_LIMIT_MAX = 3;
const RATE_LIMIT_WINDOW_SEC = 3600;
const MIN_FILL_SECONDS = 2;
const MAX_FILL_SECONDS = 86400;
const TOKEN_SKEW_MAX = 120;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const BLOCKED_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "10minutemail.com",
  "tempmail.com",
  "trashmail.com",
  "yopmail.com",
  "sharklasers.com",
  "guerrillamailblock.com",
]);

const SPAM_WORDS = [
  "viagra",
  "cialis",
  "crypto",
  "bitcoin",
  "nft",
  "forex",
  "seo service",
  "backlink",
  "porn",
  "onlyfans",
  "casino",
  "lottery",
  "prize winner",
  "click here",
  "make money fast",
  "guest post",
];

function sanitizeField(v: unknown): string {
  return String(v || "")
    .trim()
    .replace(/[\r\n\t\0]/g, " ");
}

function getDataDir(): string {
  const dir = path.join(process.cwd(), ".form-data");
  try {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true, mode: 0o750 });
    }
  } catch {
    // serverless read-only filesystem fallback (e.g. Vercel)
  }
  return dir;
}

function loadSmtpConfig(): SmtpConfig | null {
  const envHost = (process.env.SMTP_HOST || "").trim();
  const envUser = (process.env.SMTP_USER || "").trim();
  const envPass = (process.env.SMTP_PASS || "").trim();

  if (envHost && envUser && envPass) {
    return {
      host: envHost,
      port: parseInt(process.env.SMTP_PORT || "587", 10) || 587,
      user: envUser,
      pass: envPass,
      from: (process.env.SMTP_FROM || envUser).trim(),
      from_name: (process.env.SMTP_FROM_NAME || "Elevate at DVT").trim(),
    };
  }

  // Look for Plesk .form-data/smtp.json (either in app root or old-site-backup)
  const candidates = [
    path.join(process.cwd(), ".form-data", "smtp.json"),
    path.join(process.cwd(), "..", "old-site-backup", ".form-data", "smtp.json"),
  ];

  for (const cfgPath of candidates) {
    try {
      if (!fs.existsSync(/*turbopackIgnore: true*/ cfgPath)) continue;
      const raw = JSON.parse(
        fs.readFileSync(/*turbopackIgnore: true*/ cfgPath, "utf8")
      ) as Record<
        string,
        unknown
      >;
      const host = String(raw.host || "").trim();
      const user = String(raw.user || "").trim();
      const pass = String(raw.pass || "").trim();
      if (!host || !user || !pass) continue;
      return {
        host,
        port: Number(raw.port) || 587,
        user,
        pass,
        from: String(raw.from || user).trim(),
        from_name: String(raw.from_name || "Elevate at DVT").trim(),
      };
    } catch {
      // try next path
    }
  }

  return null;
}

function appendLog(dataDir: string, file: string, line: string) {
  try {
    fs.appendFileSync(path.join(dataDir, file), line + "\n");
  } catch {
    // ignore on read-only filesystems
  }
}

export async function POST(req: Request) {
  const dataDir = getDataDir();
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "0.0.0.0";
  const nowSec = Math.floor(Date.now() / 1000);
  const nowIso = new Date().toISOString();

  try {
    const body = (await req.json()) as InquirePayload;

    const name = sanitizeField(body.name);
    const email = sanitizeField(body.email);
    const phone = sanitizeField(body.phone);
    const notes = String(body.notes || "").trim();
    const interest = sanitizeField(body.interest).slice(0, 100);
    const sourcePage = sanitizeField(body.source_page).slice(0, 160);
    const landingPage = sanitizeField(body.landing_page).slice(0, 220);
    const honeypot = String(body.company_url || "").trim();
    const started = Number(body.form_started || 0);

    // 1. Honeypot — silent ok to avoid tipping off bots
    if (honeypot.length > 0) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\thoneypot\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    // 2. Timing guard when client sends form_started
    if (started > 0) {
      const elapsed = nowSec - started;
      if (
        elapsed < MIN_FILL_SECONDS ||
        elapsed > MAX_FILL_SECONDS ||
        started > nowSec + TOKEN_SKEW_MAX
      ) {
        appendLog(
          dataDir,
          "spam.log",
          `${nowIso}\t${ip}\ttoo_fast_or_stale\t${name}\t${email}\telapsed=${elapsed}`
        );
        return NextResponse.json({ ok: true });
      }
    }

    // 3. Field validation
    if (!name || name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { ok: false, error: "Please provide your name." },
        { status: 400 }
      );
    }
    if (!email || !EMAIL_RE.test(email) || email.length > 180) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email." },
        { status: 400 }
      );
    }
    if (phone.length > 40 || notes.length > 4000) {
      return NextResponse.json(
        { ok: false, error: "One of the fields is too long." },
        { status: 400 }
      );
    }

    // 4. Disposable domain check
    const domain = email.split("@")[1]?.toLowerCase() || "";
    if (domain && BLOCKED_DOMAINS.has(domain)) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\ttemp_email\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    // 5. Content heuristics
    const urlMatches = `${notes} ${name}`.match(/https?:\/\/|www\./gi);
    if (urlMatches && urlMatches.length >= 2) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\ttoo_many_links\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    const blob = `${name} ${notes} ${phone}`.toLowerCase();
    for (const word of SPAM_WORDS) {
      if (blob.includes(word)) {
        appendLog(
          dataDir,
          "spam.log",
          `${nowIso}\t${ip}\tkeyword:${word}\t${name}\t${email}`
        );
        return NextResponse.json({ ok: true });
      }
    }

    // 6. Per-IP rate limiting
    const rateHash = crypto.createHash("sha256").update(ip).digest("hex");
    const ratePath = path.join(dataDir, `rate_${rateHash}.json`);
    let timestamps: number[] = [];
    try {
      if (fs.existsSync(ratePath)) {
        const parsed = JSON.parse(fs.readFileSync(ratePath, "utf8")) as {
          ts?: number[];
        };
        timestamps = (parsed.ts || []).filter(
          (t) => nowSec - Number(t) < RATE_LIMIT_WINDOW_SEC
        );
      }
    } catch {
      timestamps = [];
    }

    if (timestamps.length >= RATE_LIMIT_MAX) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\trate_limit\t${name}\t${email}`
      );
      return NextResponse.json(
        {
          ok: false,
          error:
            "Too many requests. Please try again later or call 480-251-5537.",
        },
        { status: 429 }
      );
    }

    timestamps.push(nowSec);
    try {
      fs.writeFileSync(ratePath, JSON.stringify({ ts: timestamps }));
    } catch {
      // ignore if read-only
    }

    // 7. Record accepted inquiry privately in .form-data/inquiries.tsv
    appendLog(
      dataDir,
      "inquiries.tsv",
      `${nowIso}\t${name}\t${email}\t${phone}\t${sanitizeField(notes)}\t${ip}`
    );

    const subject = interest
      ? `Elevate inquiry (${interest}) from ${name}`
      : `Elevate inquiry from ${name}`;
    const mailBody = [
      "New Elevate at DVT inquiry",
      "=========================",
      `To: Jonathan Tribble <${INQUIRY_TO}>`,
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone || "Not provided"}`,
      ...(interest ? [`Interest: ${interest}`] : []),
      ...(sourcePage ? [`Submitted From: ${sourcePage}`] : []),
      ...(landingPage && landingPage !== sourcePage
        ? [`First Landing Page: ${landingPage}`]
        : []),
      `IP: ${ip}`,
      `Time: ${nowIso}`,
      "",
      "Notes:",
      notes || "None",
    ].join("\n");

    // 8A. Google Workspace / SMTP delivery (from env or .form-data/smtp.json)
    const smtpCfg = loadSmtpConfig();
    if (smtpCfg) {
      try {
        const transporter = nodemailer.createTransport({
          host: smtpCfg.host,
          port: smtpCfg.port,
          secure: smtpCfg.port === 465,
          requireTLS: smtpCfg.port === 587,
          auth: {
            user: smtpCfg.user,
            pass: smtpCfg.pass,
          },
        });

        await transporter.sendMail({
          from: `"${smtpCfg.from_name}" <${smtpCfg.from}>`,
          to: INQUIRY_TO,
          replyTo: email,
          subject,
          text: mailBody,
          headers: {
            "X-Mailer": "ElevateInquiryForm",
            "X-Elevate-Recipient": "jonathan-tribble",
          },
        });

        appendLog(
          dataDir,
          "mail.log",
          `${nowIso}\tto=${INQUIRY_TO}\tsent=1\tvia=smtp${smtpCfg.port}\tfrom=${email}`
        );
        return NextResponse.json({ ok: true, to: INQUIRY_TO });
      } catch (err) {
        const msg = sanitizeField(
          err instanceof Error ? err.message : String(err)
        );
        appendLog(dataDir, "mail.log", `${nowIso}\tsmtp_error\t${msg}`);
        return NextResponse.json(
          {
            ok: false,
            error:
              "Could not send email just now. Please call 480-251-5537 or email jonathant@elevateatdvt.com.",
          },
          { status: 502 }
        );
      }
    }

    // 8B. Optional Webhook fallback
    const webhookUrl = process.env.INQUIRE_WEBHOOK_URL;
    if (webhookUrl) {
      const fwd = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "elevateatdvt-web",
          to: INQUIRY_TO,
          name,
          email,
          phone,
          notes,
          submittedAt: nowIso,
        }),
      });
      if (!fwd.ok) {
        return NextResponse.json(
          { ok: false, error: "Upstream delivery failed." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, to: INQUIRY_TO });
    }

    // 8C. Optional Resend fallback
    const resendKey = process.env.RESEND_API_KEY;
    if (resendKey) {
      const emailRes = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from:
            process.env.RESEND_FROM_EMAIL ||
            "Elevate at DVT <onboarding@resend.dev>",
          to: [INQUIRY_TO],
          reply_to: email,
          subject,
          text: mailBody,
        }),
      });
      if (!emailRes.ok) {
        return NextResponse.json(
          { ok: false, error: "Email delivery failed." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, to: INQUIRY_TO });
    }

    // No mail provider configured (local dev / demo)
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}
