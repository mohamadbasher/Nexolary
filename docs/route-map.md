# Route map

Locales: `he` (default, `/` → `/he`), `ar`, `en`. Every public page exists in all three with
reciprocal `hreflang` + `x-default`.

## Public (static at build time)

| Path | Page |
| --- | --- |
| `/{locale}` | Home — sections `#top #about #services #demos #process #tech #contact` |
| `/{locale}/services` | 17 services in 6 groups |
| `/{locale}/services/{slug}` | websites, commerce, erp, crm, automation, mobile, restaurants, bookings, field-service, wholesale, integrations, analytics, loyalty, portals, maintenance, local-search, saas |
| `/{locale}/industries` | 7 industries |
| `/{locale}/industries/{slug}` | distributors, contractors, restaurants, retail, appointments, growing-teams, founders |
| `/{locale}/demos` | 8 sample demos |
| `/{locale}/demos/{id}` | b2b, field, restaurant, shop, erp, crm, booking, assistant |
| `/{locale}/about`, `/process`, `/contact` | |
| `/{locale}/privacy`, `/terms`, `/accessibility` | Marked as drafts pending legal review |
| `/{locale}/campaigns/{slug}` | Campaign landing pages, `noindex`, only in their own locale |
| `/{locale}/start/{offer}` | Ad landing pages for new businesses: `apps`, `websites`, `online-shops` (all three languages; ads run in Hebrew and Arabic). `noindex`, not in the sitemap or menus, not blocked in `robots.txt` so ad platforms can check them. The main button opens the form with the service and `src=start-{offer}`; an ad link's own `?src=` is joined (e.g. `start-apps-meta`) |

Sitemap: 126 URLs (campaigns excluded). `robots.txt` disallows `/admin`, `/api/`, campaigns.

## Legacy

Old single-page anchors (`/#services` etc.) still land on the matching home section.
Unknown paths return a real 404, localized from the URL.

## Staff (dynamic, noindex)

| Path | Who |
| --- | --- |
| `/admin/login` | Email + password, then TOTP if enabled |
| `/admin` | Enquiry queue (owner: all; sales: assigned only) |
| `/admin/leads/{id}` | Detail, stage, assignment, next action, notes, consent |
| `/admin/outbox` | Owner-notification jobs, retry |
| `/admin/insights` | Aggregates (cells under 5 suppressed) |
| `/admin/content` | Content review + JSON export |
| `/admin/team` | Owner: add/deactivate staff |
| `/admin/security` | Enable two-factor |

## API

| Route | Notes |
| --- | --- |
| `POST /api/enquiries` | 201 new · 200 replay (same key) · 400 · 403 (origin / closed market) · 409 (same key, different body) · 413 · 415 · 429 · 503 |
| `POST /api/events` | Allowlisted first-party events only |
| `GET /api/cron/outbox` | `CRON_SECRET` bearer |
| `/api/auth/*` | better-auth (sign-up disabled) |
