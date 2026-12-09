# Game of Python

**Game of Python** is a beginner-friendly web application where learners with zero coding experience learn Python through bite-sized interactive mini-games, progress tracking, student feedback workflows, and AI explainer videos for difficult topics.

> **Current Milestone:** **All 5 Phases Complete** — Ready for `npm install`, database seeding, local verification, and Vercel + Neon deployment (see [DEPLOYMENT.md](./DEPLOYMENT.md)).

---

## Architecture & Folder Structure

```text
game-of-python/
├── prisma/
│   ├── schema.prisma              # Full 14-model relational schema + NextAuth tables
│   └── seed.ts                    # Seeds 7 worlds, 35 topics, 4 starter multi-level lessons, 5 badges
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   │   ├── [...nextauth]/route.ts   # NextAuth handler (Credentials + Google)
│   │   │   │   └── register/route.ts        # Email/password registration endpoint
│   │   │   ├── badges/route.ts              # Badge catalog & earned status
│   │   │   ├── onboarding/route.ts          # Saves onboarding quiz & unlocks starter topics
│   │   │   ├── progress/
│   │   │   │   ├── route.ts                 # GET summary / POST checkpoint auto-save
│   │   │   │   └── merge/route.ts           # Merges guest localStorage progress on sign-in
│   │   │   └── topics/
│   │   │       ├── route.ts                 # Lists worlds & topics with progress
│   │   │       └── [slug]/route.ts          # Topic detail with lessons, levels & video
│   │   ├── auth/signin/page.tsx   # Sign In / Sign Up / Continue as Guest page
│   │   ├── profile/page.tsx       # Progress ring, XP, streaks, heatmap, badge shelf
│   │   ├── topics/
│   │   │   ├── page.tsx           # 7-World visual Topic Map dashboard
│   │   │   └── [slug]/page.tsx    # Topic briefing & Phase 1 progress checkpoint
│   │   ├── globals.css
│   │   ├── layout.tsx             # Root layout with skip link, ThemeProvider, ProgressProvider
│   │   └── page.tsx               # Landing page
│   ├── components/
│   │   ├── landing/               # HeroGamePreview (Framer Motion), LandingContent
│   │   ├── layout/                # Responsive Navbar, Footer
│   │   ├── onboarding/            # OnboardingModal ("Have you coded before?")
│   │   ├── profile/               # ProgressRing, ActivityHeatmap
│   │   ├── providers/             # AppProviders, ThemeProvider, ProgressProvider
│   │   └── topics/                # TopicMap (connected world nodes & status filters)
│   ├── lib/
│   │   ├── i18n/                  # Multi-language-ready dictionary structure
│   │   ├── validations/           # Zod request schemas
│   │   ├── auth.ts                # NextAuth configuration
│   │   ├── curriculum.ts          # Single source of truth for 7 worlds & 35 topics
│   │   ├── guest-storage.ts       # LocalStorage guest state helpers
│   │   ├── password.ts            # Node crypto scrypt password hashing
│   │   ├── prisma.ts              # PrismaClient singleton
│   │   └── progress-service.ts    # Server-side XP, streak, unlock & badge logic
│   └── types/next-auth.d.ts
├── .env.example
├── next.config.ts
├── package.json
├── tailwind.config.ts
└── vitest.config.ts
```

### Key Architectural Decisions (Phase 1)
1. **Guest-First + Seamless Merge**: Learners can jump straight into playing without creating an account. Progress is persisted in `localStorage` (`gop_guest_progress_v1`). Upon signing up or signing in, `ProgressProvider` automatically calls `POST /api/progress/merge`, which monotonically merges topic statuses (`LOCKED < UNLOCKED < IN_PROGRESS < COMPLETED < MASTERED`), adds XP, records streak history, and clears the local guest cache.
2. **Full Schema Upfront**: `prisma/schema.prisma` defines all 14 domain models (`User`, `Topic`, `Lesson`, `Level`, `GameAttempt`, `Progress`, `Badge`, `UserBadge`, `Video`, `VideoWatch`, `Feedback`, `FeedbackReply`, `Notification`, `StreakLog`) so Phases 2–5 can build without breaking migrations.
3. **Color-Blind-Safe & Accessible UI**: Every topic status uses a distinct icon, text label, and high-contrast border/badge (`🔒 Locked`, `▶️ Unlocked`, `🔄 In progress`, `✅ Completed`, `⭐ Mastered`) with full keyboard focus rings and light/dark mode support.

---

## Setup Steps

### Prerequisites
- **Node.js** 20+ and **npm** (or pnpm)
- **MySQL 8+** database (local MySQL / XAMPP / [Aiven](https://aiven.io) / [TiDB Cloud](https://tidbcloud.com) / [Railway](https://railway.app))

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment Variables
Copy `.env.example` to `.env` and fill in your database and auth secrets:
```bash
cp .env.example .env
```
Minimum required variables for local development:
- `DATABASE_URL`: PostgreSQL connection string
- `NEXTAUTH_URL`: `http://localhost:3000`
- `NEXTAUTH_SECRET`: random 32+ character string (e.g. `openssl rand -base64 32`)
- *(Optional)* `GOOGLE_CLIENT_ID` & `GOOGLE_CLIENT_SECRET`: enables Google OAuth sign-in

### 3. Push Schema & Seed the Database
```bash
npm run db:generate
npm run db:push
npm run db:seed
```

### 4. Start the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. Run Quality Checks & Tests
```bash
npm run typecheck
npm run lint
npm test
npx playwright install chromium
npm run test:e2e
```

For production hosting on Vercel + Neon/Supabase, see [DEPLOYMENT.md](./DEPLOYMENT.md).

---

## Content-Authoring Guide (Adding New Topics, Lessons, and Games)

1. **Register the Topic Metadata** in `src/lib/curriculum.ts`:
   Add an entry to `CURRICULUM_TOPICS` with a unique `slug`, `world`, `worldOrder`, `order`, `description`, `isDifficult` (`true` if it requires an AI explainer video), `estimatedMin`, and `xpReward`.
2. **Add Lesson & Levels** in `prisma/seed.ts` (or via the Phase 3 `/admin` panel):
   - Keep `explanation` under **150 words** in plain, encouraging beginner English.
   - Add 3–5 `levels` with increasing `difficulty` (`1` to `5`) using one of the `GameType` enums:
     - `DRAG_DROP` (`config: { lines: string[], correctOrder: number[] }`)
     - `FILL_BLANK` (`config: { blanks: string[], expectedOutput: string }`)
     - `BUG_HUNTER` (`starterCode` with a beginner bug + `config: { expectedOutput: string }`)
     - `OUTPUT_PREDICTOR` (`config: { options: string[], correctAnswer: string }`)
     - `CODE_CHALLENGE` (`config: { testCases: { input: string, expectedOutput: string }[] }`)
     - `MINI_ADVENTURE` (scenario config + test cases)
   - Provide **3 progressive hints** (`hints: [gentleNudge, specificClue, nearAnswer]`) and a working `solutionCode` so learners never hit a dead end.
3. **Difficult Topics (`isDifficult: true`)**:
   Include an entry in the `Video` table (automatically scaffolded by `prisma/seed.ts`) with a `script` following: `hook → analogy → code example → common mistake → recap`.
4. **Re-run the seed script**:
   ```bash
   npm run db:seed
   ```
   The seed script uses `upsert`, so existing user progress is preserved.

---

## Roadmap
- **Phase 1 (Complete)**: Project setup, Prisma schema & seed, NextAuth + Guest merge, Landing page, 7-World Topic Map, Profile & Progress tracking.
- **Phase 2 (Complete)**: Web Worker Pyodide runtime, responsive Monaco Editor, friendly Python error translator, interactive mini-game engine across 5 complete topics, and `/api/attempts`.
- **Phase 3 (Complete)**: Floating feedback widget, student ticket tracker (`/feedback`), notification bell, rate limiting & sanitization, and role-protected `/admin` inbox, analytics, and CMS (`ADMIN` / `EDITOR`).
- **Phase 4 (Complete)**: Lazy-loaded AI explainer video player (captions, playback speed, transcript, skip & watch tracking), 5-part scripts for all 9 difficult topics, expanded badge evaluation, and World Completion PDF certificates.
- **Phase 5 (Complete)**: `<MotionConfig reducedMotion="user">`, security headers, `/api/health`, route loading skeletons, custom 404/error boundaries, Playwright E2E suite (`e2e/core-flow.spec.ts`), and [DEPLOYMENT.md](./DEPLOYMENT.md).

### Accessing `/admin`
Promote an existing user to `ADMIN` or `EDITOR` in MySQL:
```sql
UPDATE User SET role = 'ADMIN' WHERE email = 'you@example.com';
```
