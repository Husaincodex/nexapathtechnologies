# Direct Node.js Database Setup (CMS, Admin, Audit Logs & Inquiries)

Your Next.js Node.js backend now manages all website and Admin data directly in a real database (`lib/db.ts`), instead of editing `data/cms.json` over GitHub commits:

- **CMS Tables**: `cms_projects`, `cms_jobs`, `cms_team_members`, `cms_testimonials`, `cms_social_links`, `cms_settings`
- **Admin & Audit Tables**: `admin_users`, `admin_access_logs`, `admin_change_logs`
- **Contact Form Inbox**: `contact_inquiries`
- **Auto-Seeding**: On first request, missing tables are automatically created (`CREATE TABLE IF NOT EXISTS ...`) and seeded once from `data/cms.json` cleanly via `db_meta`.

Zero extra npm dependencies are required — all cloud SQL & KV drivers use native Node.js HTTPS `fetch()`.

---

## Option 1 (Recommended — Free & Fastest): Neon / Netlify PostgreSQL

1. Create a free PostgreSQL database on **[Neon](https://console.neon.tech/)** (0.5 GB free tier) or enable **Netlify DB** in your Netlify site dashboard.
2. Copy the PostgreSQL connection string (`postgresql://user:pass@ep-....neon.tech/neondb?sslmode=require`).
3. In Netlify / Vercel -> **Environment Variables** (or local `.env.local`), set either:
   - `NETLIFY_DATABASE_URL` (auto-injected by Netlify DB), or
   - `DATABASE_URL` / `NEON_DATABASE_URL`
4. Redeploy once. Every Admin save, Social Media link change, AI Chat toggle, User creation, and Contact Form inquiry writes directly to PostgreSQL in real time.

---

## Option 2 (Free Edge SQLite): Turso / LibSQL

1. Create a free database on **[Turso](https://turso.tech/)** (5 GB free storage, 500M row reads/month).
2. Add environment variables:
   - `TURSO_DATABASE_URL=libsql://your-db-name.turso.io`
   - `TURSO_AUTH_TOKEN=your-auth-token`
3. Redeploy. All relational tables initialize and sync automatically.

---

## Option 3 (Free Key-Value Cache DB): Upstash Redis / Vercel KV

Add:
- `UPSTASH_REDIS_REST_URL` (or `KV_REST_API_URL`)
- `UPSTASH_REDIS_REST_TOKEN` (or `KV_REST_API_TOKEN`)

---

## Option 4: Local Node.js Server / VPS (`yarn start`)

When running on a writable Node.js server with no external cloud DB variables configured, data automatically persists directly on disk in `data/nexapath-db.json` (git-ignored) seeded from `data/cms.json`.

Verify your active database engine at any time by visiting `/api/health`.
