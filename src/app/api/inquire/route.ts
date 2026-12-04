import { NextResponse } from "next/server";

interface InquirePayload {
  name?: string;
  email?: string;
  phone?: string;
  notes?: string;
  company_url?: string;
  form_started?: number;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as InquirePayload;

    // Honeypot check — silently accept bots without processing
    if (body.company_url && body.company_url.trim().length > 0) {
      return NextResponse.json({ ok: true });
    }

    const name = (body.name || "").trim().slice(0, 120);
    const email = (body.email || "").trim().slice(0, 180);
    const phone = (body.phone || "").trim().slice(0, 40);
    const notes = (body.notes || "").trim().slice(0, 4000);

    if (!name || !email || !EMAIL_RE.test(email)) {
      return NextResponse.json(
        { ok: false, error: "Please provide a valid name and email." },
        { status: 400 }
      );
    }

    const webhookUrl = process.env.INQUIRE_WEBHOOK_URL;
    if (webhookUrl) {
      const fwd = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          source: "elevateatdvt-web",
          name,
          email,
          phone,
          notes,
          submittedAt: new Date().toISOString(),
        }),
      });
      if (!fwd.ok) {
        return NextResponse.json(
          { ok: false, error: "Upstream delivery failed." },
          { status: 502 }
        );
      }
    }

    const resendKey = process.env.RESEND_API_KEY;
    const toEmail = process.env.INQUIRE_TO_EMAIL || "jonathant@elevateatdvt.com";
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
          to: [toEmail],
          reply_to: email,
          subject: `Elevate at DVT Access Request — ${name}`,
          text: [
            `Name: ${name}`,
            `Email: ${email}`,
            `Phone: ${phone || "Not provided"}`,
            "",
            "Notes:",
            notes || "None",
          ].join("\n"),
        }),
      });
      if (!emailRes.ok) {
        return NextResponse.json(
          { ok: false, error: "Email delivery failed." },
          { status: 502 }
        );
      }
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }
}

