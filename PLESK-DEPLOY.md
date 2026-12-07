# Deploying Elevate at DVT to Plesk (`elevateatdvt.com`)

Your Plesk dashboard (`elevateatdvt.com`) currently shows **PHP 8.3.27**, **Git**, **Docker Proxy Rules**, and **`httpdocs`**, without the **Node.js** extension enabled yet. You can deploy using **either** option below — both include real-time live ADS-B radar traffic and SEO indexing enabled by default.

---

## Option A — Enable Node.js in Plesk (Recommended for Git Pull Deploy)

1. In Plesk, go to **Extensions** (left sidebar) → search for **Node.js** → install/enable it.
2. Open **Websites & Domains → elevateatdvt.com → Git** → click **Add Repository**:
   - Repository URL: `https://github.com/Aian24/elevateatdvt.git`
   - Branch: `main`
   - Deployment mode: **Automatic** or **Manual**
3. Under **Git → Additional deployment actions**, add:
   ```bash
   npm ci && npm run build
   ```
4. Open **Node.js** in `elevateatdvt.com`:
   - **Node.js version:** `20.x` or `22.x`
   - **Application Mode:** `production`
   - **Application Root:** `/httpdocs` (or your repo root)
   - **Document Root:** `/httpdocs/public`
   - **Application Startup File:** `server.js`
5. Click **Enable Node.js** → **NPM install** (if not run by Git action) → **Restart App**.
6. Verify live routes:
   - `https://elevateatdvt.com/`
   - `https://elevateatdvt.com/api/radar/` (live ADS-B JSON around KDVT)
   - `https://elevateatdvt.com/sitemap.xml` & `https://elevateatdvt.com/robots.txt`

---

## Option B — PHP 8.3.27 + Apache (`httpdocs` Static Export — Zero Node.js Needed on Server)

If you prefer **not** to install the Node.js extension on Plesk, build the static + PHP bundle locally (or in CI) and upload/deploy the `out/` folder to `httpdocs/`:

1. Run locally:
   ```bash
   npm run build:plesk
   ```
2. Upload the contents of `./out/` into Plesk `httpdocs/` (via File Manager / SFTP / a dedicated `plesk-build` branch).
3. Apache + PHP 8.3.27 automatically serves:
   - All 5 prerendered SEO HTML pages (`/`, `/facility/`, `/membership/`, `/fuel-handling/`, `/faq/`)
   - `sitemap.xml` and `robots.txt`
   - `radar.php` (live ADS-B proxy using PHP cURL with 10s cache — no CORS issues!)
   - `inquire.php` (request access form handler logging to `.form-data/inquiries.csv` and sending email to `jonathant@elevateatdvt.com`)

---

## Post-Launch SEO Checklist

1. Confirm `https://elevateatdvt.com/robots.txt` allows crawling and references `https://elevateatdvt.com/sitemap.xml`.
2. Confirm `https://elevateatdvt.com/sitemap.xml` lists all 5 pages.
3. Submit `https://elevateatdvt.com/sitemap.xml` in **Google Search Console** and request indexing for `/`, `/facility/`, `/membership/`, `/fuel-handling/`, and `/faq/`.
4. Verify Schema.org JSON-LD (address `22644 N 17th Ave, Phoenix, AZ 85027`, `LocalBusiness`, `FAQPage`, `BreadcrumbList`) in Google's Rich Results Test.

