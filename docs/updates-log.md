# Updates log

Every change to the Nexolary site, newest first.

**How to use this file**
- With every change, add an entry: the date, what was **added / changed / removed**, the commit, and whether it is live.
- Ideas the owner saved for later go in [future-notes.md](future-notes.md). Remove an idea from there once it is done, and record it here.
- The reasons behind design and product choices are in [decisions.md](decisions.md).

**Live status:** nexolary.com still serves the old site (v1, branch `main`). The new site (v2) is on branch `rebuild-v2` and is **not live** yet. Going live follows [release.md](release.md) and needs the owner's yes.

---

## 2026-12-23 — Services menu click + new services page (not live yet)
- **Changed:** clicking “Services” in the header with the mouse now opens the all-services page. Hovering still opens the menu. On touch screens and with the keyboard, the menu still opens as before, and its “all services” link goes to the same page.
- **Changed:** the services page (`/services`) now follows the home design:
  - A row of jump buttons under the title, one per group.
  - One band per group, with the group title and description on one side and glowing service cards on the other.
  - Each service has its own icon, a short text and “details”. Soft lights alternate between the bands; phones get compact cards.
- **Added:** a browser test for the click behaviour and the page layout; the existing menu test now opens Services by hover.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner’s yes.

## 2026-12-22 — LIVE: new site on nexolary.com
- **Changed:** nexolary.com now serves the new site (v2) in Hebrew, Arabic and English. Deployed with `vercel --prod`; checked: pages answer 200, the admin login page opens, the daily job refuses calls without its secret.
- **Added:** production database (Neon, Frankfurt, project Nexolary), set as `DATABASE_URL` in Vercel; tables created; owner login `info@nexolary.com` created (one-time password, to be changed on first sign-in, with two-step sign-in turned on).
- **Changed:** GitHub `main` now holds v2. The old site’s README commit stays in history; the old code is tag `v1-legacy`.
- **Still open:** lawyer review of the legal pages (they show a draft notice), enquiry emails are off (enquiries appear in the admin), founder details for About, a test enquiry from the live site.

## 2026-12-22 — Getting ready to go live
- **Added:** production settings in Vercel: sign-in secret, scheduled-job secret, privacy salt, site address `https://nexolary.com`, owner email `info@nexolary.com`. The secrets were generated on the PC and never shown.
- **Added:** `vercel.json`: a daily job at 03:00 UTC (outbox and deleting visit counts older than 400 days), and server code in Frankfurt (`fra1`), closest to Israel.
- **Changed:** `.vercelignore` now keeps the local database, local staff logins and env files from ever being uploaded. The old file from v1 did not exclude them.
- **Waiting for:** the production database (Neon, created by the owner in Vercel → Storage), then the database setup, the owner login, and the deployment.

## 2026-12-22 — Contact box light on all sides; updates log; branch on GitHub
- **Changed:** the soft violet light that showed only under the contact box (“Which step in your work takes too much time?”) now glows evenly from all four sides. Same light, same strength. It appears on every page that has this box.
- **Added:** this updates log, linked from the README next to the future notes.
- **Added:** branch `rebuild-v2` pushed to GitHub. Not live: `main` and nexolary.com are unchanged.

## 2026-12-22 — Sample pictures removed (01bca6d)
- **Removed:** the sample product screen in the hero and the drawn shop screen in the first services card. A real screenshot will be added once a live project can be shown (future notes #3).
- **Changed:** the hero is back to headline, one button, “we reply within one business day”, and the numbers row.
- **Changed:** the home page is now 5,705 px on desktop (was 7,055) and 8,163 px on a phone (was 9,952).

## 2026-12-22 — Home redesign after the CEO review (fce71f8)
- **Changed:** each home section has its own shape:
  - Services: one wide card, three cards and a full-width strip.
  - Industries: compact tiles.
  - Process: a numbered timeline.
  - Why us: the terms beside a short “what stays with you” checklist.
  - Technologies: a thin strip.
- **Changed:** the gradient text is only in the hero. Section titles are plain white.
- **Changed:** inner pages use the same lights, glowing cards, timeline and contact box as the home page.
- **Added:** a floating WhatsApp button on every page, with a short greeting.
- **Added:** “We reply within one business day” in the hero, every contact box and the contact page.
- **Added:** anonymous visit counts. No cookies, names or IP addresses, and visitors can switch it off. The staff console shows them under «المؤشرات»: pages, how far visitors scroll on the home page, sources, devices, and WhatsApp/phone/email taps. The old tracker never counted anything because of a bug, which is now fixed.
- **Changed:** the privacy page wording changed to match the visit counts. The lawyer must confirm it.
- **Added:** a founder block on About. It stays hidden until a real photo, name, role and bio are supplied.
- **Added:** tests for the new home layout, the WhatsApp button and the visit counts.
- **Removed:** the three check-mark points under the hero button.
- **Saved for later:** case studies, and real results in the numbers row (future notes #1 and #2).

## 2026-12-22 — New site v2 (c7870f6)
- **Added:** the site in three languages (Hebrew default, Arabic, English), with:
  - 17 service pages and 7 industry pages.
  - 8 sample demos.
  - A two-step enquiry form and a staff console at `/admin`.
  - Draft legal pages.
- **Added:** a new header (Services and Industries menus, language switcher, glass effect after scrolling) and the hero “Technology that moves your business forward” with one button and the numbers row (100% · 17 · 7 · 3 · 5 · ∞).
- **Changed:** the whole site was rebuilt from scratch. The old site is kept as git tag `v1-legacy`.

## 2026-10-28 — README rewritten (b961e6f, on `main`, old site)

## 2026-08-01 — First site, v1 (1cb476c) — live on nexolary.com
