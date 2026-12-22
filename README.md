# Nexolary — website v2

Trilingual (Hebrew default, Arabic, English) marketing site with eight interactive sample demos,
a two-step enquiry form, and a small staff console for following up enquiries.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Kysely (Postgres / PGlite) · better-auth · zod · Vitest · Playwright.

The previous site is kept as git tag `v1-legacy`.

## Run it locally

```bash
npm install
npm run dev            # http://localhost:3400  (development)
# or, closer to production:
npm run build
npm run start:local    # http://localhost:3400  (production build, local database)
```

No environment variables are needed locally. The first start creates `.data/` (gitignored):

- `.data/dev` — local PGlite database
- `.data/FIRST-LOGIN.local.txt` — two local staff logins for `/admin` (owner + sales), random passwords
- `.data/auth-secret.local` — local sign-in secret

Owner notifications are written to a local table (`dev_mail`) and never sent.

## Checks

```bash
npm run check          # typecheck + lint + unit/integration tests
npm run test:e2e       # Playwright against http://localhost:3400 (start the server first)
```

## Layout

| Folder | What lives there |
| --- | --- |
| `app/(public)/[locale]` | Public pages (`he`, `ar`, `en`) |
| `app/(admin)/admin` | Staff console (Arabic, RTL, noindex) |
| `app/api` | Enquiry intake, first-party events, outbox cron, auth |
| `content/` | All public copy, catalogue (17 services, 7 industries, 8 demos), markets, campaigns |
| `features/` | Demos (state machines + views), enquiry form, home sections |
| `server/` | Database, auth, enquiries, outbox, permissions, leads |
| `adapters/` | Mail adapters (local sink / Resend, off unless explicitly enabled) |
| `migrations/` | SQL schema |
| `ui/` | Design tokens, CSS, shared components |
| `docs/` | Decisions, route map, release steps, evidence |

## Notes we keep up to date

- [docs/updates-log.md](docs/updates-log.md) — every change, newest first (add an entry with each change)
- [docs/future-notes.md](docs/future-notes.md) — ideas the owner saved for later
- [docs/decisions.md](docs/decisions.md) — why things were built the way they are

See [docs/release.md](docs/release.md) before any deployment. Nothing in this branch has been deployed.
