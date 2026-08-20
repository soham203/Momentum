# Momentum

A personal habit tracker: daily habit check-offs with streaks, goals
that can auto-track progress from linked habits, a consistency
calendar, and an insights dashboard. React + TypeScript + Vite +
Tailwind CSS on the frontend, Supabase (Postgres + Auth) as the
backend.

## Stack

- **Frontend**: React 19, React Router, TanStack Query, Tailwind CSS v4
- **Backend**: Supabase (Postgres with Row Level Security, email/password + Google OAuth)
- **Charts**: Recharts
- **Deployment**: Vercel (static SPA) + Supabase (hosted)

## Local setup

```bash
npm install
cp .env.example .env.local   # fill in your Supabase project URL + anon key
npm run dev
```

You'll need a Supabase project with the schema in
[`supabase/schema.sql`](supabase/schema.sql) applied (SQL Editor →
paste → run). See that file's comments for what each table/policy
does — every table has Row Level Security scoping reads/writes to
`auth.uid()`.

## Scripts

- `npm run dev` — start the dev server
- `npm run build` — type-check and build for production
- `npm run preview` — serve the production build locally
- `npm run lint` — run oxlint

## Project structure

- `src/pages/` — route-level components
- `src/components/` — presentational + shared UI components
- `src/hooks/` — Supabase data-fetching/mutation hooks (React Query)
- `src/lib/` — pure logic: date math, stats/streak computation, sound playback
- `src/context/` — auth, modal, and other app-wide React context
- `supabase/schema.sql` — canonical database schema
- `docs/ASSETS.md` — how the generated images/audio/favicon were made, for regenerating later

## Deployment

Deploys to Vercel as a static SPA (`vercel.json` handles client-side
routing rewrites). Required environment variables:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

In the Supabase dashboard, add your production URL to **Authentication
→ URL Configuration → Redirect URLs**, and if using Google sign-in,
make sure the Google OAuth client's authorized redirect URI matches
Supabase's callback URL.
