# Events

First-party only. No third-party pixels, tags or analytics scripts are loaded. No cookies, no visitor IDs, no IP addresses, no names.

| Event | Fired when | Dimensions sent |
| --- | --- | --- |
| `page_view` | Each page is opened (`ui/Measure.tsx`) | `page` (page key), `locale`, `device`, `source` (first page of a visit only) |
| `section_view` | A home-page section first reaches the middle of the screen (once per section per page load) | `section`, `locale`, `page`, `device` |
| `contact_click` | Email / phone / WhatsApp link clicked (`ui/ContactLink.tsx`) | `channel`, `variant` (`float` = the floating WhatsApp button), `page`, `locale`, `device` |
| `demo_start` | A sample demo is started | demo dimensions |
| `demo_complete` | A demo reaches its final state | same |
| `brief_start` | Step 1 of the enquiry form is touched | same |

Allowlisted dimensions (`app/api/events/route.ts`): locale, market, serviceId, industryId, demoId, campaign, channel, variant, page, section, source, device. Each value is at most 40 characters of `A–Z a–z 0–9 _ -`, so free text, contact details and URLs cannot be stored.

- **Page key** (`pageKeyOf` in `lib/events.ts`): `home`, `services`, `service-<slug>`, `industry-<slug>`, `demo-<slug>`, `campaign-<slug>`, the fixed pages, or `other`. Query strings and anything unexpected become `other`.
- **Source** (`sourceOf`): the referrer reduced to a category — direct, google, bing, facebook, instagram, whatsapp, linkedin, tiktok, x, youtube, email, other. The referrer URL itself is never sent. Moving inside the site is not a source.
- **Device**: phone / tablet / desktop from the screen width only.

Rules:
- Off by default since 2026-12-30 (before that: on by default). Nothing is counted until the visitor turns it on in Privacy settings (`ConsentButton`, stored in localStorage `nx_consent_v1` with `v: 2`; an older "on" without `v: 2` is ignored). Browsers that send Global Privacy Control or Do Not Track are never counted. Enquiries work with counting off.
- The route answers crawlers, link previews (WhatsApp, Facebook…) and automated/headless browsers with 204 and stores nothing. The Playwright suite runs as "HeadlessChrome" for the same reason.
- Other sites cannot post events (same-origin check); bodies over 1 KB are refused.
- Events older than 400 days are deleted by the daily cron (`/api/cron/outbox`, `eventsPurged` in its answer).
- An enquiry is recorded server-side once (idempotency key), never inferred from clicks.
- No "qualified" or "won" event is emitted by the site; those are staff stages in the console.
- The staff console shows the last 30 days under **المؤشرات** (Insights): views, top pages, how far visitors get on the home page, sources, devices, contact clicks by channel and by button. Cells under 5 show as «<5».
