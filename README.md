# MedSnap Study

Free, lightweight, offline-capable nursing and medical student quiz & flashcard web app by **@medsnapdaily**.

Designed mobile-first for students on phones with limited data: fast loads, compressed WebP sketchnote infographics, local progress tracking, and installable PWA support.

---

## Features

- **Topic Quizzes (`/quizzes`)**: One question at a time, shuffled questions and shuffled answer options on every attempt, instant feedback, concise clinical explanations, linked sketchnote infographics, and a results breakdown with **Retry missed questions**.
- **Flashcards (`/flashcards`)**: Tap-to-flip cards with swipe gestures and buttons (**Knew it** / **Review again**), topic filtering, known/to-learn counts, and spaced-repetition-lite re-queuing within the same session.
- **Daily Question & Streaks (`/daily`)**: One deterministic question per day (shared across all users for the same date), streak counter that increments on consecutive days and resets after a missed day, and a **Share my result** button using the Web Share API with clipboard fallback.
- **Progress (`/progress`)**: Per-topic accuracy, total questions answered, current and best streaks, a **Suggested to Practise** (weak topics) section, and a confirmed **Reset progress** option.
- **Offline PWA**: Installs on Android/iOS home screens and works offline after the first visit.
- **Dark Mode**: High-contrast light and dark themes with reduced-motion support.

---

## Decisions

1. **Accent colour**: Chose Clinical Teal (`#0F766E` / `#0D9488`) for high WCAG AA contrast in both light and dark modes.
2. **Daily Question determinism & timezone**: Picks the daily question using an FNV-1a hash of the user's local calendar date (`YYYY-MM-DD`) across all questions sorted by `id`, so everyone gets the same question for that date and streaks align with the student's local day.
3. **Best score calculation**: `bestScore` per topic updates only on full-topic quiz attempts (retrying only missed questions still counts toward total answered/accuracy without distorting full-topic best scores).
4. **Static + dynamic SEO tags**: `index.html` ships default Open Graph and Twitter card tags pointing to `/og-image.png` for social crawlers (WhatsApp, X), while `SeoHead` updates titles, descriptions, and canonical URLs per route.
5. **Links & contact**: Social links, including TikTok, and the topic-request email live in `src/lib/config.ts` so you can update them in one file directly on GitHub's web editor.
6. **Authentication**: `/login` and `/signup` use a MongoDB-backed API with bcrypt password hashes and HttpOnly session cookies. Study progress is still stored locally in the browser and is not synced between devices.
7. **Clinical review flag**: Every quiz question and flashcard includes `"reviewed": false` so you can audit clinical accuracy and flip each item to `true` before promoting it.

---

## Folder Structure

```text
public/
  infographics/        # Compressed .webp sketchnote images
  og-image.png         # Social preview image (1200x630)
  robots.txt
  sitemap.xml
src/
  components/          # Layout, Header, BottomNav, Footer, InfographicCard, etc.
  data/
    topics.json        # Topic metadata list
    quizzes/*.json     # One JSON file per topic
    flashcards/*.json  # One JSON file per topic
    index.ts           # Dynamic topic loaders
  lib/                 # storage, scoring, streak, daily picker, theme, seo, config
  pages/               # Lazy-loaded route pages
  types/               # TypeScript interfaces
```

---

## How to Add Content (No Local Setup Needed)

You can edit JSON files directly inside the GitHub mobile app or browser editor. Every push to `main` triggers the CI build and redeploys automatically.

### 1. Add Questions to an Existing Topic

Open `src/data/quizzes/<topic-id>.json` (for example `src/data/quizzes/pharmacology.json`) and add a new object to the JSON array:

```json
{
  "id": "pharm-q-04",
  "topicId": "pharmacology",
  "question": "A client taking spironolactone should be monitored most closely for which electrolyte abnormality?",
  "options": [
    "Hyperkalemia",
    "Hypokalemia",
    "Hypernatremia",
    "Hypocalcemia"
  ],
  "correctIndex": 0,
  "explanation": "Spironolactone is a potassium-sparing diuretic that blocks aldosterone, causing potassium retention.",
  "infographic": "/infographics/cardio-cardiac-drugs.webp",
  "difficulty": "easy",
  "reviewed": true
}
```

- `correctIndex` is 0-based (`0` = first option, `3` = fourth option).
- `infographic` is optional; omit the field if the question does not have one.
- Update `questionCount` for that topic in `src/data/topics.json`.

### 2. Add Flashcards to an Existing Topic

Open `src/data/flashcards/<topic-id>.json` and add an object:

```json
{
  "id": "pharm-fc-06",
  "topicId": "pharmacology",
  "front": "Normal therapeutic lithium serum range",
  "back": "0.6 to 1.2 mEq/L (levels above 1.5 mEq/L indicate toxicity; avoid dehydration and NSAIDs).",
  "reviewed": true
}
```

- Update `flashcardCount` for that topic in `src/data/topics.json`.

### 3. Add a New Topic

1. Add a new entry to `src/data/topics.json`:
   ```json
   {
     "id": "renal",
     "name": "Renal & Electrolytes",
     "slug": "renal",
     "description": "AKI vs. CKD, dialysis care, and potassium/sodium imbalances.",
     "icon": "activity",
     "questionCount": 5,
     "flashcardCount": 10,
     "isSample": false
   }
   ```
   Supported `icon` values: `heart-pulse`, `pill`, `clipboard-list`, `wind`, `activity`, `baby`.
2. Create `src/data/quizzes/renal.json` and `src/data/flashcards/renal.json`.
3. Register both in `quizLoaders` and `flashcardLoaders` inside `src/data/index.ts`.
4. Add `/quizzes/renal` to `public/sitemap.xml`.

### 4. Add an Infographic

1. Compress your sketchnote to `.webp` (recommended width: 720px–1080px, under 100 KB).
2. Upload it to `public/infographics/your-image-name.webp`.
3. Reference it on any question as `"infographic": "/infographics/your-image-name.webp"`.

---

## Deploying from GitHub (Vercel or Netlify)

Both `vercel.json` and `netlify.toml` are included with SPA routing fallbacks.

### Option A: Vercel (Recommended)

1. Push this repository to GitHub as `medsnap-study`.
2. Go to [vercel.com](https://vercel.com) on your phone, sign in with GitHub, and tap **Add New Project**.
3. Import `medsnap-study`. Vercel auto-detects **Vite** (`npm run build`, output directory `dist`).
4. Tap **Deploy**. Every future push to `main` deploys automatically.

### Option B: Netlify

1. Push this repository to GitHub as `medsnap-study`.
2. Go to [app.netlify.com](https://app.netlify.com), tap **Add new site → Import an existing project → GitHub**.
3. Select `medsnap-study` (`netlify.toml` already configures `npm run build`, `dist`, and SPA redirects).
4. Tap **Deploy site**.

### Connecting a Custom Domain

1. In Vercel (**Project → Settings → Domains**) or Netlify (**Site settings → Domain management**), enter your domain (e.g. `study.medsnapdaily.com`).
2. Add the DNS `A` or `CNAME` record shown by your host at your domain registrar.
3. Wait for SSL provisioning (usually 1–5 minutes), then update `siteUrl` in `src/lib/config.ts`, `public/robots.txt`, and `public/sitemap.xml`.

---

## Account Authentication (MongoDB)

Email/password sign-up, sign-in, persistent sessions, and sign-out use a same-origin API backed by MongoDB Atlas. Passwords are hashed with bcrypt; the browser receives only a random, HttpOnly, SameSite cookie, while the database stores a hash of the session token. The MongoDB connection string is used only on the server.

1. Create a MongoDB Atlas cluster and database user. Add the API host's outbound network access according to your Atlas plan and hosting setup; avoid opening database access to the entire internet where possible.
2. Copy the Atlas connection string and set it as `MONGODB_URI`. Optionally set `MONGODB_DB` (defaults to `medsnap_study`). For local development, put these in an ignored `.env` file based on `.env.example`.
3. Deploy the project to Vercel and add `MONGODB_URI` (and optionally `MONGODB_DB`) as server environment variables, then redeploy. The authentication API is implemented as a Vercel Function at `/api/auth/[action]`; do not prefix the MongoDB variables with `VITE_` or expose them in browser code.
4. Visit `/signup` to create an account. New accounts are signed in immediately. The API currently does not send email verification or password-reset messages.

When MongoDB is not configured, the account form stays disabled and explains that setup is needed. Study progress continues to be stored in the browser and is not synced to accounts. The regular local development command starts both the Vite app and the local API; configure `MONGODB_URI` in `.env` to test actual account creation.

## Optional: Weekly Leaderboard (Supabase)

The app works 100% offline without a backend. If you want to enable the optional weekly leaderboard:

1. Create a free project at [supabase.com](https://supabase.com).
2. Run this SQL in the Supabase SQL Editor:
   ```sql
   create table if not exists public.weekly_leaderboard (
     id uuid primary key default gen_random_uuid(),
     nickname text not null,
     week_key text not null,
     points integer not null default 0,
     streak integer not null default 0,
     updated_at timestamptz not null default now(),
     unique (nickname, week_key)
   );

   alter table public.weekly_leaderboard enable row level security;

   create policy "Public read leaderboard"
     on public.weekly_leaderboard for select using (true);

   create policy "Public upsert leaderboard"
     on public.weekly_leaderboard for insert with check (true);

   create policy "Public update leaderboard"
     on public.weekly_leaderboard for update using (true);
   ```
3. In Vercel or Netlify project environment variables, add the keys listed in `.env.example`:
   - `VITE_ENABLE_LEADERBOARD=true`
   - `VITE_SUPABASE_URL=https://your-project.supabase.co`
   - `VITE_SUPABASE_ANON_KEY=your-anon-key`
4. Trigger a redeploy. If any of these variables are missing or `VITE_ENABLE_LEADERBOARD` is not `true`, the leaderboard stays hidden and the app works normally.

