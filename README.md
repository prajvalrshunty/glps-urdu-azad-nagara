# GLPS (URDU) – AZAD NAGARA, W.NO 6 — School Community Website & Admin Portal

Official community website and content management portal for **GLPS (URDU) - AZAD NAGARA, W.NO 6**, Davanagere (North) Block, Davanagere South Constituency, Karnataka, India (DISE Code: `29140208808`).

Built with **Urdu (default, RTL)**, **English**, and **Kannada** support, verified school survey data, automated report-card PDF generation in all three languages, and a hardened Admin Panel for the Head Master and school staff.

---

## Architecture

```mermaid
flowchart LR
  Browser["Parents / Community / Admin Browser (React 18 + Vite + Tailwind + i18next)"]
  API["Node.js 20 + Express API (/api/v1) + Helmet + Zod + JWT/CSRF"]
  PDF["PDFKit Report Card Generator (UR / EN / KN)"]
  Storage["UploadStorage (Local Disk / Cloudinary + Sharp)"]
  DB["PostgreSQL via Prisma ORM (SQLite supported locally)"]

  Browser -->|HTTPS / Cookies| API
  API -->|Static SPA in prod| Browser
  API --> PDF
  API --> Storage
  API --> DB
```

---

## Source Data & Data-Quality Notes

All initial statistics and school metadata are seeded from the **Davanagere South Constituency – Government School Survey Form 2025-26** (survey date: `10 Aug 2026`).

Handled data-quality rules:
1. **Land Area (Acres):** The raw survey sheet contained `NO` instead of a numeric area. Stored as `land_area_acres = null`, displayed publicly as `"Not recorded"` (never `"NO acres"`), editable in Admin, and flagged in Admin Data Checks.
2. **Classroom Condition Gap:** `14` total classrooms vs `12` in good condition (`0` minor repair, `0` major repair) leaves `2` rooms unaccounted for. Publicly shown as `"12 of 14 classrooms in good condition"` and flagged for the admin under **Data Quality Checks**.
3. **Pending Grant/Scheme:** Raw value `0` is normalized to `null` / none.
4. **Automatic Sum Validation & Derived Metrics:**
   - Admin stats updates enforce `boys + girls === total` and `teachers + vacantPosts === sanctionedPosts`.
   - Computed dynamically: Student-Teacher Ratio (`25.3:1`), Girls Share (`72.7%`), Computers Functional (`18/20 = 90%`).
5. **Privacy Guardrails:**
   - `internal_survey_notes` (CC Camera issue, High priority, surveyor `Ameer Irshad`, `CRP Urdu Maganahalli`) are **admin-only** and never exposed on public endpoints or pages.
   - HM phone (`9902218234`) is shown publicly only when `show_hm_phone` is ON (default ON).
   - Gallery image uploads require explicit confirmation that parental consent was obtained or no identifiable children appear.

---

## Local Setup & Scripts

### Prerequisites
- Node.js 20+ and npm 10+
- PostgreSQL (for production) or SQLite (supported locally when `DATABASE_URL` starts with `file:`)

### 1. Configure Environment
```bash
cp .env.example .env
# Edit .env with your DATABASE_URL, JWT_SECRET (>=32 chars), ADMIN_EMAIL, and ADMIN_PASSWORD (>=12 chars)
```

For quick local development with SQLite:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="local-dev-secret-string-at-least-32-characters-long"
ADMIN_EMAIL="hm@glpsazadnagara.edu.in"
ADMIN_PASSWORD="ChangeMe!2026#School"
```

### 2. Install, Generate DB, Seed, and Run
```bash
npm install
npm run db:generate
npm run db:push --workspace=server
npm run db:seed
npm run dev
```
- Frontend dev server: `http://localhost:5173`
- Backend API: `http://localhost:8080`

### Available Scripts (Root)
- `npm run dev` — Run Express API and Vite dev server concurrently
- `npm run build` — Build React client (`/client/dist`) and TypeScript server (`/server/dist`)
- `npm run start` — Start production Express server (serves API + `/client/dist` on port `8080`)
- `npm run lint` — ESLint across `server/src` and `client/src`
- `npm run typecheck` — TypeScript check for both workspaces
- `npm run test` — Run server (Vitest + Supertest) and client (Vitest + RTL) suites
- `npm run test:e2e` — Run Playwright end-to-end tests against production build

---

## Environment Variables

| Variable | Required | Description |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`postgresql://...`) or local `file:./dev.db` |
| `JWT_SECRET` | Yes (prod) | Secret for signing session JWTs (minimum 32 characters) |
| `ADMIN_EMAIL` | First run | Initial `SUPER_ADMIN` email seeded on empty DB |
| `ADMIN_PASSWORD` | First run | Initial `SUPER_ADMIN` password (min 12 chars; forced change on first login) |
| `CLIENT_ORIGIN` | Yes | Allowed CORS origin(s), e.g. `https://glpsazadnagara.in` |
| `PUBLIC_SITE_URL` | Yes | Canonical public URL for sitemap, robots, and iCal links |
| `PORT` | No | Server port (default `8080`) |
| `NODE_ENV` | No | `development`, `test`, or `production` |
| `VITE_API_URL` | No | Set only when deploying client separately on Vercel/Netlify |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_SECURE`, `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`, `SCHOOL_NOTIFY_EMAIL` | No | Optional SMTP settings for enquiry/contact email alerts |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | No | Optional Cloudinary image/attachment storage (recommended on ephemeral hosts) |

---

## Deployment

### Option A: One-Command Docker Compose (Local or VPS)
```bash
cp .env.example .env
# Update JWT_SECRET and ADMIN_PASSWORD in .env
docker compose up --build -d
```
The full application (PostgreSQL + Express API + built React frontend) starts at `http://localhost:8080`.

### Option B: Render Blueprint (Unified Service + Managed Postgres)
1. Push this repository to GitHub.
2. In Render, choose **New -> Blueprint** and select the repo (`render.yaml` is included).
3. Set `ADMIN_PASSWORD` (min 12 chars), `CLIENT_ORIGIN`, `PUBLIC_SITE_URL`, and optional `CLOUDINARY_*` variables in the Render dashboard.
4. Render builds the monorepo, runs `npx prisma migrate deploy`, auto-seeds the school data and initial admin user on startup, and exposes health checks at `/api/v1/health`.

### Option C: Split Hosting (Vercel/Netlify + Render/Railway/Fly.io + Neon/Supabase)
1. **Database (Neon or Supabase):** Create a free PostgreSQL database and copy the connection string (`DATABASE_URL`).
2. **Backend (Render / Railway / Fly.io):**
   - Root directory: repository root (or deploy `Dockerfile`).
   - Build: `npm ci && npx prisma generate --schema server/prisma/schema.prisma && npm run build --workspace=server`
   - Start: `npx prisma migrate deploy --schema server/prisma/schema.prisma && npm run start --workspace=server`
   - Set `CLIENT_ORIGIN` to your Vercel/Netlify URL (e.g. `https://glps-azad-nagara.vercel.app`) and configure `CLOUDINARY_*` so uploads persist across restarts.
3. **Frontend (Vercel or Netlify):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Env var: `VITE_API_URL=https://your-backend-domain.onrender.com`

### Custom Domain & HTTPS
- Point a `CNAME` (e.g., `www`) or `A`/`ALIAS` record to your Render/Vercel host.
- Enable automatic **Let's Encrypt TLS/HTTPS** in your host dashboard and update `PUBLIC_SITE_URL` and `CLIENT_ORIGIN` to `https://...`.

### Daily Database Backup & Restore
```bash
# Automated daily backup (cron example at 02:00 AM IST):
pg_dump "$DATABASE_URL" --format=custom --file="glps_backup_$(date +%F).dump"

# Restore into a fresh database:
pg_restore --clean --if-exists --no-owner --dbname="$DATABASE_URL" glps_backup_2026-08-15.dump
```

---

## Admin Guide for Head Master & School Staff

### English Steps
1. Open `/admin/login` and sign in with the email and initial password set by the administrator.
2. On first login, you will be asked to **set a new password** (at least 12 characters, containing uppercase, lowercase, and numbers).
3. **Notices & Circulars:** Click **Notices**, fill in the title and text (in English, and optionally Urdu/Kannada), attach a PDF or image if needed, set Status to **PUBLISHED**, and click **Save Notice**.
4. **Update Statistics or School Profile:** Click **School & Stats**, edit student/teacher/classroom numbers or address/map coordinates, and save. The system automatically checks that `Boys + Girls = Total` and `Teachers + Vacant = Sanctioned`.
5. **Enquiries & Messages:** Open **Enquiries & Inbox** to view admission enquiries from parents, mark them as read, or download an Excel-ready CSV file.
6. **Survey Follow-Up:** On the **Dashboard**, review **Internal Survey Notes** (such as the CC Camera action item) and click **Mark as resolved** once completed.

### اردو رہنمائی (اسکول عملے کے لیے آسان ہدایات)
1. ویب سائٹ کے آخر میں یا پتہ بار میں `/admin/login` کھولیں اور اپنا ای میل اور پاس ورڈ درج کریں۔
2. پہلی بار لاگ اِن کرنے پر نیا مضبوط پاس ورڈ (کم از کم 12 حروف، بڑے و چھوٹے حروف اور اعداد کے ساتھ) مقرر کریں۔
3. **نیا اعلان شائع کرنے کے لیے:** بائیں مینو میں **Notices** پر کلک کریں، عنوان اور تفصیل لکھیں، اگر PDF یا تصویر ہو تو منسلک کریں، اسٹیٹس **PUBLISHED** منتخب کریں اور **Save Notice** دبائیں۔
4. **اسکول کے اعداد و شمار یا پتہ بدلنے کے لیے:** **School & Stats** میں جا کر طلبہ، اساتذہ، کلاس رومز یا نقشے کے کوآرڈینیٹس اپڈیٹ کریں۔
5. **داخلہ انکوائریز دیکھنے کے لیے:** **Enquiries & Inbox** کھولیں اور والدین کی درخواستیں دیکھیں یا CSV فائل ڈاؤن لوڈ کریں۔

---

## Quality, Accessibility & Lighthouse Scores

Measured locally against the production Express + built React server (`http://localhost:8080`) using Lighthouse and `@axe-core/playwright` (WCAG 2.1 AA):

| Page | Performance | Accessibility | Best Practices | SEO | Axe Violations |
| --- | --- | --- | --- | --- | --- |
| Home (`/`) | 99 | 100 | 100 | 100 | 0 |
| Report Card (`/report-card`) | 95 | 100 | 100 | 100 | 0 |

---

## Troubleshooting

- **Prisma client mismatch between SQLite and PostgreSQL:** Run `npm run db:generate` after changing `DATABASE_URL` between `file:...` (SQLite) and `postgresql://...` (Postgres).
- **Uploads disappear on free cloud tiers:** Render/Railway free dynos use ephemeral disks. Configure `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in production.
- **Locked admin account:** After 5 wrong password attempts, the account locks for 15 minutes automatically. Wait 15 minutes or ask a `SUPER_ADMIN` to reset the password.

---

## Open Items for the School

The following items were missing or marked as placeholders in the 2025-26 survey sheet and should be updated by the Head Master / staff in the Admin Panel:
1. **Head Master's Welcome Message** (`Admin -> Staff & Pages -> hm-message`)
2. **Vision & Mission Statement** (`Admin -> Staff & Pages -> vision-mission`)
3. **Full Street Address** (`Admin -> School & Stats`)
4. **Google/OSM Map Coordinates (Latitude & Longitude)** (`Admin -> School & Stats`)
5. **School Logo Upload** (`Admin -> School & Stats`, currently uses generic book emblem)
6. **Admission Criteria, Required Documents & Schedule Dates** (`Admin -> Staff & Pages -> admissions`)
7. **Individual Teacher Cards** (`Admin -> Staff & Pages`, currently only Head Master is seeded; 10 teachers reported in stats)
8. **School Photo Gallery Albums** (upload campus/event photos with parental consent confirmation)
9. **Land Area (Acres)** (survey sheet contained `"NO"`; stored as `"Not recorded"` until verified)
10. **2 Unaccounted Classrooms** (`14` total vs `12` good + `0` minor + `0` major repair — verify condition of remaining 2 rooms)
11. **CC Camera Issue Follow-Up** (marked High priority / immediate action required in internal survey notes — track resolution on Admin Dashboard)
