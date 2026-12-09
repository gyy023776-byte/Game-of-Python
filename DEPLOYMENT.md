+# Deployment Guide — Vercel + Neon / Supabase

This guide walks through deploying **Game of Python** to production with **Vercel** (Next.js frontend & API routes) and **Neon** or **Supabase** (PostgreSQL).

---

## 1. Provision PostgreSQL (Neon or Supabase)

### Option A: Neon
1. Create a new project in [Neon](https://neon.tech).
2. Copy the **Pooled connection string** (or direct connection string for migrations) from the Neon dashboard:
   ```text
   postgresql://USER:PASSWORD@ep-xxx.region.aws.neon.tech/neondb?sslmode=require
   ```

### Option B: Supabase
1. Create a project in [Supabase](https://supabase.com).
2. Under **Settings → Database**, copy the URI connection string (`?sslmode=require`).

---

## 2. Configure Production Environment Variables (Vercel)

In your Vercel Project → **Settings → Environment Variables**, configure:

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | PostgreSQL connection string (`?sslmode=require`) |
| `NEXTAUTH_URL` | Yes | Your production URL (e.g. `https://gameofpython.vercel.app`) |
| `NEXTAUTH_SECRET` | Yes | Strong random 32+ byte secret (`openssl rand -base64 32`) |
| `GOOGLE_CLIENT_ID` | Optional | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Optional | Google OAuth Client Secret |

### Google OAuth Callback URL
If using Google sign-in, add this Authorized Redirect URI in Google Cloud Console:
```text
https://YOUR-DOMAIN.vercel.app/api/auth/callback/google
```

---

## 3. Push Database Schema & Seed Production Content

From your local machine (pointing `.env` `DATABASE_URL` at your production/staging DB):

```bash
npm install
npx prisma generate
npx prisma db push
npx tsx prisma/seed.ts
```

> **Tip:** `prisma/seed.ts` uses `upsert`, so running it multiple times updates curriculum metadata safely without erasing user progress.

---

## 4. Deploy to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the repository in [Vercel](https://vercel.com/new).
3. Keep the default Next.js build command (`npm run build`), or override it to generate Prisma client first:
   ```bash
   npx prisma generate && npm run build
   ```
4. Deploy and verify the health endpoint:
   ```text
   GET https://YOUR-DOMAIN.vercel.app/api/health
   ```
   Expected response (`200 OK`):
   ```json
   { "ok": true, "database": "connected" }
   ```

---

## 5. Create Your First Admin User

1. Sign up normally on `/auth/signin`.
2. Promote your account in the Neon/Supabase SQL Editor:
   ```sql
   UPDATE "User" SET role = 'ADMIN' WHERE email = 'you@example.com';
   ```
3. Sign out and sign back in so your JWT refreshes with `role: "ADMIN"`, then open `/admin`.

---

## 6. Accessibility & Performance Verification Checklist

- **Pyodide Lazy Loading**: Confirm on the Landing Page (`/`) and Topic Map (`/topics`) DevTools Network tab that `pyodide.js` and WASM files do **not** download until opening a coding challenge.
- **Video Lazy Loading**: Confirm YouTube/Vimeo iframes on difficult topics (`list-comprehensions`, `recursion`, etc.) mount only when clicked.
- **Reduced Motion**: `AppProviders` wraps Framer Motion with `<MotionConfig reducedMotion="user">` and `confetti` checks `prefers-reduced-motion`.
- **Run Automated Suite Before Release**:
  ```bash
  npm run typecheck
  npm run lint
  npm test
  npx playwright install chromium
  npm run test:e2e
  ```
