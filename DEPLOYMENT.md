# Our Little Universe — Deployment Guide

## Overview

- **Frontend**: Vite React app → Vercel
- **API**: Vercel Serverless Functions (`/api/**/*.ts`)
- **Database + Storage**: Supabase

---

## Step 1: Create a Supabase Project

1. Go to [supabase.com](https://supabase.com) and create a new project.
2. Note your **Project URL** and **API keys** (Settings → API).
3. Run the SQL migration in Supabase SQL Editor:
   - Open `supabase/migrations/001_initial_schema.sql`
   - Paste the entire file content and run it.

## Step 2: Create Storage Buckets

In Supabase Dashboard → Storage → New Bucket:

| Bucket Name | Public? |
|-------------|---------|
| `photos`    | No (private) |
| `videos`    | No (private) |
| `music`     | No (private) |

## Step 3: Seed Initial Data

Create a `.env.local` file (copy from `.env.example`):

```bash
cp .env.example .env.local
```

Fill in your Supabase URL and service role key, then run:

```bash
# Seed with default PIN "0000" and admin password "admin123"
node scripts/seed.mjs

# Or with custom credentials:
INITIAL_PIN=1234 ADMIN_PASSWORD=yourpassword node scripts/seed.mjs
```

**⚠️ Change the default PIN and admin password immediately after first login.**

## Step 4: Deploy to Vercel

### Option A: Vercel CLI

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Option B: GitHub + Vercel Dashboard

1. Push your project to GitHub.
2. Go to [vercel.com](https://vercel.com) → New Project → Import your repo.
3. Framework preset: **Vite**
4. Add all environment variables (see below).

## Step 5: Set Environment Variables in Vercel

In Vercel Dashboard → Your Project → Settings → Environment Variables:

```
VITE_SUPABASE_URL          = https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY     = your-anon-key
SUPABASE_URL               = https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY  = your-service-role-key   ← NEVER expose this to frontend
JWT_SECRET                 = generate-with-openssl-rand-base64-64
ADMIN_JWT_SECRET           = generate-another-with-openssl-rand-base64-64
```

Generate secure secrets:
```bash
openssl rand -base64 64
```

---

## Customizing Your Content

### Admin Dashboard

Access at: `https://your-domain.vercel.app/admin`

- Default username: `admin`
- Default password: `admin123` (change this!)

From the Admin Dashboard you can:
- **General**: Set your name, girlfriend's name, relationship dates
- **Love Letter**: Write your personal message
- **Photos**: Upload your photos with captions and dates
- **Videos**: Upload video compilations
- **Music**: Upload your background MP3
- **Timeline**: Add your relationship milestones
- **Surprise**: Customize the final message
- **PIN**: Change the visitor access PIN

### Personalizing the Love Letter

Go to Admin → Love Letter and write your personal message. The typewriter animation will display it sentence by sentence.

### Adding Photos

Go to Admin → Photos → Upload Photos. The site supports multiple photos with captions and memory dates.

### Adding Your Song

Go to Admin → Music → Upload MP3 to add your background song.

---

## Production Security Checklist

- [ ] Change default admin password (Admin → no default password in production)
- [ ] Change default PIN from `0000` to your chosen 4-digit code
- [ ] Use strong, unique values for `JWT_SECRET` and `ADMIN_JWT_SECRET`
- [ ] Never expose `SUPABASE_SERVICE_ROLE_KEY` to the frontend
- [ ] `VITE_` prefixed variables only — these are public
- [ ] All storage buckets are set to private
- [ ] Row Level Security enabled on all tables (migration includes this)
- [ ] Rate limiting on PIN endpoint (5 attempts per 10 minutes)
- [ ] Admin dashboard only accessible with admin JWT token
- [ ] All romantic content protected behind session verification

---

## Local Development

```bash
# Install dependencies
npm install

# Start dev server (frontend on :5173, API needs Vercel CLI)
npm run dev

# Type check
npm run typecheck

# Production build
npm run build
npm run preview
```

For local API development:
```bash
npm install -g vercel
vercel dev  # starts both frontend + API functions
```

---

## Project Structure

```
mika/
├── src/
│   ├── app/            App.tsx + Zustand store
│   ├── components/
│   │   ├── entrance/   PIN authentication screen
│   │   ├── scenes/     All 6 romantic scenes
│   │   ├── flowers/    3D rose components (Three.js)
│   │   ├── ui/         Reusable UI (petals, particles, buttons)
│   │   ├── music/      Persistent music player
│   │   └── admin/      Full admin dashboard
│   ├── hooks/
│   ├── lib/            Supabase client + API helpers
│   ├── types/          TypeScript types
│   └── styles/         Global CSS
├── api/
│   ├── _lib/           Shared auth + Supabase admin
│   ├── authentication/ PIN verify, session, admin login, change PIN
│   ├── settings/       Website settings, letter, timeline, surprise
│   └── media/          Photos, videos, music (CRUD + signed URLs)
├── supabase/migrations/ SQL schema
├── scripts/            Seed script
└── vercel.json         Deployment config
```
