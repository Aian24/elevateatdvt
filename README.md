# Elevate at DVT — Next.js & TypeScript Demo

Modern Next.js (App Router) + TypeScript + Tailwind CSS + Framer Motion rebuild of [elevateatdvt.com](https://elevateatdvt.com/), built for Vercel demo deployment without altering the live production website.

See [PLAN.md](./PLAN.md) for the full architecture and asset inventory.

## Key Highlights

- **Exact Pages & Copy Preserved:** `/`, `/facility/`, `/membership/`, `/fuel-handling/`, and `/faq/`
- **Zip Code Fix:** Updated all visible addresses, Google Maps links, and Schema.org JSON-LD from `85310` to **`85027`** (`22644 N 17th Ave, Phoenix, AZ 85027`)
- **Self-Contained Assets:** All 20 images, icons, and ambient hero videos extracted into `public/assets/`
- **Interactive Features:**
  - Animated flying private-jet contrails across hero, sections, and subpages
  - Vertical right-edge airplane scrollbar (`FL450` → `KDVT`) & `Climb` scroll-to-top jet
  - Interactive `KDVT` live ADS-B / animated radar scope with click-to-lock telemetry and outbound destination vectors
  - Interactive 5-pillar Experience showcase, equal-height Facility spotlight + lightbox, and FAQ accordion
  - Active navbar tracking across both subpage routes and home scroll sections

## Local Development

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Plesk & Vercel Deployment

- **Plesk (`elevateatdvt.com`):** See [PLESK-DEPLOY.md](./PLESK-DEPLOY.md) for both **Option A (Plesk Node.js + `server.js` via Git pull)** and **Option B (PHP 8.3 `httpdocs` static export via `npm run build:plesk` with `radar.php` and `inquire.php`)**.
- **Vercel:** Push to GitHub and import the repository in Vercel.
- **SEO & Analytics:** Production indexing (`index, follow`, `sitemap.xml`, `robots.txt`, and GA4 `G-980Q8MQ8YE`) is enabled by default. Set `NEXT_PUBLIC_DEMO_MODE=true` only on staging environments where you want `noindex`.
- **Inquiry Form Delivery:** Optionally configure `RESEND_API_KEY` or `INQUIRE_WEBHOOK_URL` (see `.env.example`) for `/api/inquire` delivery.
