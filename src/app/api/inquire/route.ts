import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import dns from "node:dns/promises";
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
  website_url?: string;
  form_started?: number;
  _token?: string;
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
const EMAIL_RATE_LIMIT_MAX = 2;
const RATE_LIMIT_WINDOW_SEC = 3600;
const DEDUP_WINDOW_SEC = 86400;
const MIN_FILL_SECONDS = 2;
const MAX_FILL_SECONDS = 86400;
const TOKEN_SKEW_MAX = 120;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ALLOWED_ORIGINS = new Set([
  "elevateatdvt.com",
  "www.elevateatdvt.com",
  "localhost",
  "127.0.0.1",
]);

const BLOCKED_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamail.info",
  "guerrillamail.net",
  "guerrillamail.org",
  "guerrillamailblock.com",
  "grr.la",
  "pokemail.net",
  "10minutemail.com",
  "10minutemail.net",
  "tempmail.com",
  "tempmailo.com",
  "temp-mail.org",
  "temp-mail.io",
  "trashmail.com",
  "trashmail.net",
  "yopmail.com",
  "yopmail.fr",
  "sharklasers.com",
  "maildrop.cc",
  "getnada.com",
  "dispostable.com",
  "fakeinbox.com",
  "mohmal.com",
  "throwawaymail.com",
  "burnermail.io",
  "spam4.me",
  "mailnesia.com",
]);

const SPAM_WORDS = [
  "viagra",
  "cialis",
  "crypto",
  "bitcoin",
  "nft",
  "forex",
  "casino",
  "lottery",
  "prize winner",
  "porn",
  "onlyfans",
  "seo service",
  "backlink",
  "guest post",
  "web design",
  "redesign your website",
  "lead generation",
  "click here",
  "make money fast",
  "curating",
  "tour of experiences",
  "activations",
  "investor deck",
  "pitch deck",
  "20-minute call",
  "calendly",
  "telegram",
  "unsubscribe",
  "opt out",
  "opt-out",
  "kindly revert",
  "dear sir/madam",
  "merchant cash",
];

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const SPAM_WORD_PATTERNS = SPAM_WORDS.map((word) => ({
  word,
  regex: new RegExp(`\\b${escapeRegex(word)}\\b`, "i"),
}));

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

function getTokenSecret(dataDir: string): string {
  const envSecret = (process.env.INQUIRE_TOKEN_SECRET || "").trim();
  if (envSecret.length >= 16) return envSecret;

  const secretPath = path.join(dataDir, ".inquire-secret");
  try {
    if (fs.existsSync(secretPath)) {
      const saved = fs.readFileSync(secretPath, "utf8").trim();
      if (saved.length >= 32) return saved;
    }
    const generated = crypto.randomBytes(32).toString("hex");
    fs.writeFileSync(secretPath, generated, { mode: 0o600 });
    return generated;
  } catch {
    const fallbackSeed = `${INQUIRY_TO}|${process.env.SMTP_PASS || "elevate-dvt-2026"}`;
    return crypto.createHash("sha256").update(fallbackSeed).digest("hex");
  }
}

function issueToken(secret: string, nowSec: number): string {
  const nonce = crypto.randomBytes(10).toString("hex");
  const payload = `${nowSec}.${nonce}`;
  const sig = crypto
    .createHmac("sha256", secret)
    .update(payload)
    .digest("hex");
  return `${payload}.${sig}`;
}

function verifyToken(
  token: string,
  secret: string,
  nowSec: number,
  dataDir: string
): { valid: boolean; reason?: string } {
  const parts = token.split(".");
  if (parts.length !== 3) return { valid: false, reason: "malformed" };

  const [tsRaw, nonce, sig] = parts;
  const ts = Number(tsRaw);
  if (
    !Number.isFinite(ts) ||
    !/^[a-f0-9]{20}$/.test(nonce) ||
    !/^[a-f0-9]{64}$/.test(sig)
  ) {
    return { valid: false, reason: "format" };
  }

  const expectedSig = crypto
    .createHmac("sha256", secret)
    .update(`${tsRaw}.${nonce}`)
    .digest("hex");
  const sigBuf = Buffer.from(sig, "hex");
  const expBuf = Buffer.from(expectedSig, "hex");
  if (
    sigBuf.length !== expBuf.length ||
    !crypto.timingSafeEqual(sigBuf, expBuf)
  ) {
    return { valid: false, reason: "signature" };
  }

  const age = nowSec - ts;
  if (age < MIN_FILL_SECONDS || age > MAX_FILL_SECONDS || ts > nowSec + TOKEN_SKEW_MAX) {
    return { valid: false, reason: `age=${age}` };
  }

  const usedPath = path.join(dataDir, "used_tokens.json");
  let used: Record<string, number> = {};
  try {
    if (fs.existsSync(usedPath)) {
      used = JSON.parse(fs.readFileSync(usedPath, "utf8")) as Record<
        string,
        number
      >;
    }
  } catch {
    used = {};
  }

  if (used[nonce]) {
    return { valid: false, reason: "replay" };
  }

  const pruned: Record<string, number> = {};
  for (const [k, v] of Object.entries(used)) {
    if (nowSec - Number(v) < DEDUP_WINDOW_SEC) {
      pruned[k] = Number(v);
    }
  }
  pruned[nonce] = nowSec;
  try {
    fs.writeFileSync(usedPath, JSON.stringify(pruned));
  } catch {
    // ignore on read-only fs
  }

  return { valid: true };
}

function isAllowedOrigin(req: Request): boolean {
  const originHeader =
    req.headers.get("origin") || req.headers.get("referer") || "";
  if (!originHeader) return true;
  try {
    const parsed = new URL(originHeader);
    return ALLOWED_ORIGINS.has(parsed.hostname.toLowerCase());
  } catch {
    return false;
  }
}

async function hasValidMailDomain(domain: string): Promise<boolean> {
  if (!domain) return false;
  const timeout = new Promise<"timeout">((resolve) =>
    setTimeout(() => resolve("timeout"), 1800)
  );
  try {
    const result = await Promise.race([
      dns.resolveMx(domain).then((mx) => mx.length > 0),
      timeout,
    ]);
    if (result === "timeout") return true;
    if (result) return true;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code !== "ENOTFOUND" && code !== "ENODATA") {
      return true;
    }
  }

  try {
    const aResult = await Promise.race([
      dns.resolve4(domain).then((a) => a.length > 0),
      timeout,
    ]);
    if (aResult === "timeout") return true;
    return aResult;
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    return code !== "ENOTFOUND" && code !== "ENODATA";
  }
}

function checkAndUpdateRateLimit(
  filePath: string,
  nowSec: number,
  windowSec: number,
  maxHits: number
): boolean {
  let timestamps: number[] = [];
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8")) as {
        ts?: number[];
      };
      timestamps = (parsed.ts || []).filter(
        (t) => nowSec - Number(t) < windowSec
      );
    }
  } catch {
    timestamps = [];
  }

  if (timestamps.length >= maxHits) {
    return false;
  }

  timestamps.push(nowSec);
  try {
    fs.writeFileSync(filePath, JSON.stringify({ ts: timestamps }));
  } catch {
    // ignore if read-only
  }
  return true;
}

function isDuplicateSubmission(
  dataDir: string,
  email: string,
  notes: string,
  nowSec: number
): boolean {
  const norm = `${email.toLowerCase()}|${notes.toLowerCase().replace(/\s+/g, " ").trim()}`;
  const hash = crypto.createHash("sha256").update(norm).digest("hex");
  const dedupPath = path.join(dataDir, "recent_hashes.json");

  let recent: Record<string, number> = {};
  try {
    if (fs.existsSync(dedupPath)) {
      recent = JSON.parse(fs.readFileSync(dedupPath, "utf8")) as Record<
        string,
        number
      >;
    }
  } catch {
    recent = {};
  }

  if (recent[hash] && nowSec - Number(recent[hash]) < DEDUP_WINDOW_SEC) {
    return true;
  }

  const pruned: Record<string, number> = {};
  for (const [k, v] of Object.entries(recent)) {
    if (nowSec - Number(v) < DEDUP_WINDOW_SEC) {
      pruned[k] = Number(v);
    }
  }
  pruned[hash] = nowSec;
  try {
    fs.writeFileSync(dedupPath, JSON.stringify(pruned));
  } catch {
    // ignore on read-only fs
  }
  return false;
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
      ) as Record<string, unknown>;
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

export async function GET(req: Request) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json(
      { ok: false, error: "Forbidden origin." },
      { status: 403 }
    );
  }
  const dataDir = getDataDir();
  const secret = getTokenSecret(dataDir);
  const nowSec = Math.floor(Date.now() / 1000);
  const token = issueToken(secret, nowSec);
  return NextResponse.json(
    { ok: true, token },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(req: Request) {
  const dataDir = getDataDir();
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "0.0.0.0";
  const nowSec = Math.floor(Date.now() / 1000);
  const nowIso = new Date().toISOString();

  if (!isAllowedOrigin(req)) {
    appendLog(dataDir, "spam.log", `${nowIso}\t${ip}\tbad_origin`);
    return NextResponse.json(
      { ok: false, error: "Forbidden origin." },
      { status: 403 }
    );
  }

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
    const honeypotAlt = String(body.website_url || "").trim();
    const started = Number(body.form_started || 0);
    const token = String(body._token || "").trim();

    // 1. Dual honeypot — silent ok to avoid tipping off bots
    if (honeypot.length > 0 || honeypotAlt.length > 0) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\thoneypot\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    // 2. Signed challenge token check
    const secret = getTokenSecret(dataDir);
    const tokenCheck = verifyToken(token, secret, nowSec, dataDir);
    if (!tokenCheck.valid) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\ttoken:${tokenCheck.reason}\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    // 3. Mandatory timing guard
    const elapsed = nowSec - started;
    if (
      !Number.isFinite(started) ||
      started <= 0 ||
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

    // 4. Field validation
    if (!name || name.length < 2 || name.length > 120) {
      return NextResponse.json(
        { ok: false, error: "Please provide your name." },
        { status: 400 }
      );
    }
    if (!email || !EMAIL_RE.test(email) || email.includes("..") || email.length > 180) {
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

    // 5. Disposable domain & MX verification
    const domain = email.split("@")[1]?.toLowerCase() || "";
    if (domain && BLOCKED_DOMAINS.has(domain)) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\ttemp_email\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    if (!(await hasValidMailDomain(domain))) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\tinvalid_mx:${domain}\t${name}\t${email}`
      );
      return NextResponse.json(
        { ok: false, error: "Please provide a valid email domain." },
        { status: 400 }
      );
    }

    // 6. Content, URL & whole-word keyword checks — flag instead of dropping
    const spamFlags: string[] = [];
    const suspiciousLinks = `${name} ${notes}`.match(
      /https?:\/\/|www\.|bit\.ly\/|tinyurl\.com\/|t\.me\/|wa\.me\/|<a\s|<script|\]\(https?:\/\//gi
    );
    if (suspiciousLinks && suspiciousLinks.length > 0) {
      spamFlags.push("link");
    }

    const blob = `${name} ${notes} ${phone}`;
    for (const { word, regex } of SPAM_WORD_PATTERNS) {
      if (regex.test(blob)) {
        spamFlags.push(`keyword:${word}`);
      }
    }

    if (spamFlags.length > 0) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\tflagged:${spamFlags.join(",")}\t${name}\t${email}`
      );
    }

    // 7. Per-IP and per-email rate limiting + duplicate payload guard
    const ipHash = crypto.createHash("sha256").update(ip).digest("hex");
    if (
      !checkAndUpdateRateLimit(
        path.join(dataDir, `rate_${ipHash}.json`),
        nowSec,
        RATE_LIMIT_WINDOW_SEC,
        RATE_LIMIT_MAX
      )
    ) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\trate_limit_ip\t${name}\t${email}`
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

    const emailHash = crypto
      .createHash("sha256")
      .update(email.toLowerCase())
      .digest("hex");
    if (
      !checkAndUpdateRateLimit(
        path.join(dataDir, `rate_email_${emailHash}.json`),
        nowSec,
        RATE_LIMIT_WINDOW_SEC,
        EMAIL_RATE_LIMIT_MAX
      )
    ) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\trate_limit_email\t${name}\t${email}`
      );
      return NextResponse.json(
        {
          ok: false,
          error:
            "We already received an inquiry from this email recently. Please call 480-251-5537 if urgent.",
        },
        { status: 429 }
      );
    }

    if (isDuplicateSubmission(dataDir, email, notes, nowSec)) {
      appendLog(
        dataDir,
        "spam.log",
        `${nowIso}\t${ip}\tduplicate_payload\t${name}\t${email}`
      );
      return NextResponse.json({ ok: true });
    }

    // 8. Record accepted inquiry privately in .form-data/inquiries.tsv
    appendLog(
      dataDir,
      "inquiries.tsv",
      `${nowIso}\t${name}\t${email}\t${phone}\t${sanitizeField(notes)}\t${ip}`
    );

    const baseSubject = interest
      ? `[Elevate Web Lead] ${interest} — ${name}`
      : `[Elevate Web Lead] Inquiry from ${name}`;
    const subject =
      spamFlags.length > 0 ? `[Possible spam] ${baseSubject}` : baseSubject;
    const mailBody = [
      "New Elevate at DVT inquiry",
      "=========================",
      ...(spamFlags.length > 0
        ? [`Flagged Reason: ${spamFlags.join(", ")}`]
        : []),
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

    // 9A. Google Workspace / SMTP delivery (from env or .form-data/smtp.json)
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
          from: `"${sanitizeField(smtpCfg.from_name)}" <${sanitizeField(smtpCfg.from)}>`,
          to: INQUIRY_TO,
          replyTo: email,
          subject,
          text: mailBody,
          headers: {
            "X-Mailer": "ElevateInquiryForm",
            "X-Elevate-Source": "website-form",
            "X-Elevate-Recipient": "jonathan-tribble",
            ...(spamFlags.length > 0
              ? { "X-Elevate-Possible-Spam": spamFlags.join(", ") }
              : {}),
          },
        });

        appendLog(
          dataDir,
          "mail.log",
          `${nowIso}\tto=${INQUIRY_TO}\tsent=1\tvia=smtp${smtpCfg.port}\tfrom=${email}`
        );
        return NextResponse.json({ ok: true });
      } catch (err) {
        const msg = sanitizeField(
          err instanceof Error ? err.message : String(err)
        );
        appendLog(dataDir, "mail.log", `${nowIso}\tsmtp_error\t${msg}`);
        return NextResponse.json(
          {
            ok: false,
            error:
              "Could not send email just now. Please call 480-251-5537.",
          },
          { status: 502 }
        );
      }
    }

    // 9B. Optional Webhook fallback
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
      return NextResponse.json({ ok: true });
    }

    // 9C. Optional Resend fallback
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
      return NextResponse.json({ ok: true });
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
