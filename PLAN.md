# Elevate at DVT — Redesign & Modernization Plan

> **Goal:** Rebuild `https://elevateatdvt.com/` as a modern **Next.js (App Router) + TypeScript** web application ready for a **Vercel demo link** without modifying the live production website. Preserves **100% of the exact pages, copy, facts, and SEO structure**, extracts and bundles **all live media assets** from `elevateatdvt.com`, fixes the zip code error from `85310` to **`85027`**, upgrades typography/layout/interactivity, and adds custom airplane animations.

---

## 1. Tech Stack (Node.js + TypeScript + Vercel-Ready)

- **Framework:** Next.js 16 (App Router) with React 19 & strict TypeScript
- **Styling:** Tailwind CSS v4 with obsidian black (`#080807`), aviation gold (`#d4a24c` / `#f2c977`), and crisp white (`#ffffff`) tokens
- **Typography:** `Montserrat` (modern geometric aviation display), `Inter` (clean UI sans), and `JetBrains Mono` (cockpit telemetry) via `next/font/google`
- **Animations:** `framer-motion` + custom SVG private-jet animations & scroll-linked motion
- **Deployment Target:** Vercel (`src/app/api/inquire/route.ts` API route, `robots.ts` & `sitemap.ts` with `NEXT_PUBLIC_DEMO_MODE` toggle)

---

## 2. Exact Pages & Content Preserved

All **5 routes** from `elevateatdvt.com/sitemap.xml` are reproduced with exact facts and copy:

| Route | Title | Key Content |
| :--- | :--- | :--- |
| `/` | Elevate at DVT — Private Luxury Hangar at Deer Valley Airport | Hero ambient video & poster, 5 Experience Pillars (`01`–`05`), Facility Gallery (`Reception`, `Members' Lounge`, `The Bar`, `Coffee & Bites`, `The Boardroom`), Interactive `KDVT` Airspace Radar (`30 NM`), Request Access contact & inquiry form |
| `/facility/` | Private Hangar Facility at Deer Valley Airport | `A private hangar world at Deer Valley Airport`, `Inside the facility` (5 visual cards), `Why Deer Valley Airport (KDVT)`, `Hangar specifications`, `Who the facility is for` |
| `/membership/` | Private Hangar Membership at KDVT | `Private membership, by invitation`, `What membership typically includes`, `How access works`, `Is Elevate right for you?`, `What sets Elevate apart from a traditional FBO` |
| `/fuel-handling/` | Jet-A Fuel & Priority Handling at Deer Valley | `Fuel and handling at Elevate`, `Competitive Jet-A pricing`, `Priority runway access & expedited handling`, `Full-service support`, `Fuel farm and capacity` |
| `/faq/` | FAQ — Private Hangar at Deer Valley Airport | Interactive accordion covering all 10 exact Q&As (`85027` address corrected) |

---

## 3. Zip Code Correction (`85310` → `85027`)

All instances across UI blocks, footers, Google Maps links, FAQ answers, and Schema.org JSON-LD (`LocalBusiness`, `Organization`, `FAQPage`) were corrected to:

- `22644 N 17th Ave, Phoenix, AZ 85027`
- `https://www.google.com/maps/search/?api=1&query=22644+N+17th+Ave+Phoenix+AZ+85027`

---

## 4. Extracted Media Assets (`public/assets/`)

All 20 verified files extracted from `https://elevateatdvt.com/assets/`:
- **Hero & Exterior:** `hero-lcp.webp`, `hero-lcp.jpg`, `exterior-facade.webp`, `exterior-facade.jpg`
- **Hero Ambient Video:** `video/elevate-hangar-hero.mp4`, `video/elevate-hangar-hero.webm`
- **Experience Scenes:** `sunset2.webp`, `scene-02-runway.webp`, `IMG_6125.webp`, `scene-04-lounge.webp`, `scene-05-hangar.webp`
- **Facility Gallery:** `g-reception.webp`, `g-lounge.webp`, `g-barlong.webp`, `g-bar.webp`, `g-meeting.webp`
- **Airspace & Icons:** `jet-aerial.webp`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`

---

## 5. Layout, Interactivity & Airplane Animations

- **Full-Width Editorial Layout:** Edge-to-edge layout with comfortable horizontal gutters (`px-6 sm:px-10 lg:px-16 xl:px-24`), typographic logo without icons, and centered subpage editorial layouts.
- **Interactive Experience Showcase:** Widescreen stage + 5-column selector strip (`01`–`05`).
- **Interactive Facility Gallery:** Equal-height spotlight card paired with 5 space selector cards and a full-screen keyboard-accessible lightbox.
- **Interactive `KDVT` Radar Scope:** Live ADS-B feed (`airplanes.live` / `adsb.lol`) with smooth animated telemetry fallback, rotating sweep beam, expanding pulse rings, sweep-reactive blip pings, live cursor `HDG / NM` readout, click-to-lock aircraft telemetry HUD, and clickable member destinations that launch animated outbound jets.
- **Scroll & Airplane Motion:** Right-edge vertical `AirplaneScrollbar` (`FL450` → `KDVT`) that flips nose-up/down with scroll direction, floating `Climb` scroll-to-top jet button, bi-directional scroll fade-in/out & parallax (`ScrollReveal` / `ScrollParallax`), and ambient `HeroFlightPath` / `SectionFlybyJets` contrails across pages.

