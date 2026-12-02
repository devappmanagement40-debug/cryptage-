# DIAMANT

## Project Overview
Full-stack investment and payments platform. Express + TypeScript backend, React + Vite frontend, PostgreSQL via Drizzle ORM, Passport.js session auth, NowPayments crypto integration. Replit development uses its isolated managed database; Plesk production uses Supabase.

## Stack
- **Backend**: Express 5, TypeScript, Passport.js (local strategy), Drizzle ORM
- **Frontend**: React 18, Vite, Tailwind CSS, Radix UI, TanStack Query, Wouter
- **Database**: PostgreSQL via Supabase (pooler connection)
- **Payments**: NowPayments (crypto)

## Running the app
Install the imported dependencies with `pnpm install --frozen-lockfile`.
Replit provides `DATABASE_URL` for development. Set `SESSION_SECRET` in Replit
Secrets, then use the **Run** button (`Start application`) to start the app on
port 5000. Set `SUPABASE_DATABASE_URL` only when intentionally connecting an
environment to Supabase; never point a development test run at production data.

```bash
npm run dev       # development (port 5000)
npm run build     # production build
npm start         # serve production build
npm run db:push   # explicit schema change: review the target database first
```

Development does not run `db:push`, startup seeding, or legacy-data migrations.
The Replit development database is separate from Plesk's Supabase database and
is for fictitious test accounts only. Do not use real customer data or test
financial operations against live accounts. When `SUPABASE_DATABASE_URL` is
configured, the app uses the Supabase data-protection path.

## Required Secrets
- `SUPABASE_DATABASE_URL` — Supabase PostgreSQL pooler connection string (only for environments intentionally connected to Supabase)
- `SESSION_SECRET` — express-session secret
- `CUSTOMER_DATA_ENCRYPTION_KEY` — 32-byte encryption key encoded as 64 hexadecimal characters; use the exact same key in Replit and Plesk

## Environment Variables
- `PORT` — defaults to 5000
- `APP_URL` / `PUBLIC_URL` — public HTTPS URL read from the Plesk environment (`APP_URL` has priority); no hard-coded domain fallback is used, and payment callbacks remain unavailable until one is valid
- `CUSTOMER_DATA_ENCRYPTION_ENABLED` — keep unset or `false` until the explicit customer-data migration has completed

## Notes
- Production startup retains its existing seeding and migration behavior.
- Production deployment targets Plesk (nginx reverse proxy + Passenger)
- Customer-data encryption is activated only after `npm run migrate:customer-data-encryption -- --apply` completes during a planned maintenance window. The command is explicit and never runs at startup; its default mode only reports counts. Configure the same key on both hosts before migration, stop old app instances during the backfill, and enable `CUSTOMER_DATA_ENCRYPTION_ENABLED=true` only after deploying the code that reads encrypted records.
- See `.agents/memory/` for architecture decisions and known quirks

## User Preferences
- After each requested change is complete and verified, commit the finished project changes and push them to `origin/main` on `devappmanagement40-debug/Deva`. Do not push unfinished intermediate work. This repository is public, so never commit secrets or sensitive data.
