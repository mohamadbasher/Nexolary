# Release steps (owner) — NOT done; every step needs the owner's go-ahead

nexolary.com serves v2 since 2026-12-22; the latest deploy was on 2026-12-24 (see the updates log). Every new deploy still needs the owner's explicit yes.

## 1. Before anything
- [ ] Approve copy in all three languages (native-speaker read of `ar` and `he`).
- [ ] Confirm the contact email / phone / WhatsApp shown on the site.
- [ ] Approve or replace the proposed logo.
- [ ] Have the privacy, terms and accessibility drafts reviewed, then remove the draft banners.
- [ ] `npm run check:legal` prints **READY** (it blocks while legal facts are missing or the site does not match the texts — see `docs/legal-review.md`). Do not deploy the new legal pages while it prints HOLD.
- [ ] Decide which markets accept enquiries (`content/markets.ts`).

## 2. Infrastructure (owner creates these, values never go in chat or git)
- [ ] Managed Postgres database → `DATABASE_URL`
- [ ] In Vercel (Production only): `BETTER_AUTH_SECRET` (random 32+ bytes), `BETTER_AUTH_URL=https://nexolary.com`,
      `NEXT_PUBLIC_SITE_URL=https://nexolary.com`, `CRON_SECRET`, `IP_HASH_SALT`, `OWNER_NOTIFY_EMAIL`
- [ ] Mail (optional, after approval): `MAIL_ADAPTER=resend`, `MAIL_FROM`, `RESEND_API_KEY`, verified sending domain.
      Real sending starts only when `MAIL_LIVE=1` is also set.
- [ ] Vercel cron: `GET /api/cron/outbox` every 5 minutes with header `Authorization: Bearer $CRON_SECRET`
- [ ] Domain: `www.nexolary.com` → `nexolary.com` (the proxy also redirects `www` as a fallback)

## 3. Database
```bash
DATABASE_URL=... npm run db:migrate
DATABASE_URL=... npm run admin:provision -- --email <owner email> --name "<name>" --role owner
```
The one-time password prints once in the owner's own terminal. Sign in at `/admin`, then enable two-factor in **الأمان**.

## 4. Preview first
- [ ] Deploy to a Vercel **Preview** with a separate database; run `npm run test:e2e` against it (`PLAYWRIGHT_BASE_URL`).
- [ ] Submit one real test enquiry; check it appears once in `/admin` and the outbox job reaches "sent" (or stays queued if mail is off).

## 5. Production
- [ ] `vercel --prod` — only on the owner's explicit yes.
- [ ] Re-submit sitemap in Search Console; check old URLs land correctly.

## Rollback
Promote the previous production deployment in Vercel (instant). The legacy code is tag `v1-legacy`.
The database is additive; enquiries received on v2 stay in Postgres.

## Not rehearsed yet
Backup/restore and rollback with a pending outbox job (R08) — do this on Preview before going live.
