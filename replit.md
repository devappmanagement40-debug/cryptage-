# DIAMANT

## Project Overview
Full-stack investment and payments platform. Express + TypeScript backend, React + Vite frontend, PostgreSQL via Drizzle ORM, Passport.js session auth, NowPayments crypto integration. Replit and Plesk use the same user-confirmed external PostgreSQL database, `neondb`; it is the only application database.

## Stack
- **Backend**: Express 5, TypeScript, Passport.js (local strategy), Drizzle ORM
- **Frontend**: React 18, Vite, Tailwind CSS, Radix UI, TanStack Query, Wouter
- **Database**: PostgreSQL via the shared `neondb` connection
- **Payments**: NowPayments (crypto)

## Running the app
Install the imported dependencies with `pnpm install --frozen-lockfile`.
Set `SUPABASE_DATABASE_URL` in every runtime to the same `neondb` connection.
The app deliberately refuses to fall back to Replit's managed `DATABASE_URL`.
Set `SESSION_SECRET` in Replit Secrets, then use the **Run** button
(`Start application`) to start the app on port 5000.

```bash
npm run dev       # development (port 5000)
npm run build     # production build
npm start         # serve production build
npm run db:push   # explicit schema change: review the target database first
```

Development does not run `db:push`, startup seeding, legacy-data migrations, or
automatic financial jobs. Replit and Plesk share the same accounts and financial
data, so manual actions in the Replit preview affect the live database. Do not
use the preview for test registrations or financial operations.

## Required Secrets
- `SUPABASE_DATABASE_URL` — required shared PostgreSQL connection string for `neondb`, in every runtime
- `SESSION_SECRET` — express-session secret
- `CUSTOMER_DATA_ENCRYPTION_KEY` — 32-byte encryption key encoded as 64 hexadecimal characters; use the exact same key in Replit and Plesk

## Environment Variables
- `PORT` — defaults to 5000
- `APP_URL` / `PUBLIC_URL` — public HTTPS URL read from the Plesk environment (`APP_URL` has priority); no hard-coded domain fallback is used, and payment callbacks remain unavailable until one is valid
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `GOOGLE_REDIRECT_URI` — optional Google OAuth web-client settings; the redirect URI must be the exact HTTPS callback `/api/auth/google/callback` registered in Google Cloud
- `CUSTOMER_DATA_ENCRYPTION_ENABLED` — keep unset or `false` until the explicit customer-data migration has completed

## Notes
- Production startup retains its existing seeding and migration behavior.
- Production deployment targets Plesk (nginx reverse proxy + Passenger)
- Customer-data encryption is activated only after `npm run migrate:customer-data-encryption -- --apply` completes during a planned maintenance window. The command is explicit and never runs at startup; its default mode only reports counts. Configure the same key on both hosts before migration, stop old app instances during the backfill, and enable `CUSTOMER_DATA_ENCRYPTION_ENABLED=true` only after deploying the code that reads encrypted records.
- See `.agents/memory/` for architecture decisions and known quirks

## User Preferences
- After each requested change is complete and verified, commit the finished project changes and push them to `origin/main` on `devappmanagement40-debug/Deva`. Do not push unfinished intermediate work. This repository is public, so never commit secrets or sensitive data.
