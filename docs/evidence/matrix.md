# Evidence matrix — rebuild-v2 (2026-12-22)

**PASS** = checked by an automated test or a recorded manual check here. **PARTIAL** = part checked, gap noted.
**NOT RUN** = needs people, devices, accounts or a live environment that were not available. Nothing was deployed.

Commands behind the results: `npm run typecheck` (clean) · `npm run lint` (clean) · `npm test` (7 files, 55 tests) ·
`npm run build` (ok) · `npm run test:e2e` against the local production build (34/34).

## Migration and content

| ID | Result | Evidence / gap |
| --- | --- | --- |
| M01 | PARTIAL | Legacy kept (tag `v1-legacy`, folder `nexolary-legacy-v1`); no unrelated edits found. A clean clone + `npm install` on another machine was not rehearsed |
| M02 | PARTIAL | Old URLs/anchors and the old (non-sending) contact form inventoried from legacy code + 2026-10-31 audit. Live site not re-captured (owner asked not to touch it) |
| M03 | PARTIAL | `e2e/site.spec` opens all six legacy anchors → correct section. Focus/back/reload checked by hand on one anchor only |
| M04 | PASS | `e2e/site.spec`: titles, one H1, canonical, reciprocal hreflang + x-default in all locales |
| M05 | PASS | `unit/content.test`: exactly 17 service IDs, one group each, all industry refs resolve, no security/QA pages |
| M06 | PASS | `e2e/site.spec` crawls 126 sitemap URLs + every internal link: no 404/empty page. Localized 404 checked |
| M07 | PARTIAL | Each service has its own outcomes, deliverables, limits, FAQ; demos labelled "sample". Needs a human editorial read |
| M08 | PASS | `unit/content.test` price scan on all copy; `e2e` visible-text scan on every page + JSON-LD has no Offer/price |
| M09 | PASS | `.next/static` scanned: no brief text, editorial JSON keys, secret names, local logins |
| M10 | PARTIAL | Enquiry dry-run (local sink) works; email/phone/WhatsApp links work; contact details still need owner confirmation. Mobile menu is a native modal `<dialog>`, so its links are not focusable while closed |

## Visual and language

| ID | Result | Evidence / gap |
| --- | --- | --- |
| V01 | PARTIAL | Logo SVG on dark/light; favicon SVG. Not checked at 16px or monochrome. Marked **proposed** |
| V02 | PARTIAL | Screenshots 360/375/390/768/1024/1366/1440/1920 (`docs/evidence`); 320px overflow test passes. Not every page at every width |
| V03 | PARTIAL | Brief draft is in sessionStorage only, never in the URL. Locale switch mid-brief not tested automatically |
| V04 | PARTIAL | Phones/emails/SKUs isolated as LTR inside RTL; reviewed on screenshots. No native-speaker review |
| V05 | PARTIAL | Menu Escape + focus return tested. Full tab-order walk not recorded |
| V06 | PARTIAL | Focus ring, reduced motion (CSS), live regions present. Zoom/high-contrast not walked through |
| V07 | NOT RUN | Needs human screen-reader users |
| V08 | PARTIAL | Gulf copy variant by market; no invented offices. Not tested across timezone combinations |

## Demos

| ID | Result | Evidence / gap |
| --- | --- | --- |
| D01–D08 | PASS | `unit/machines.test` (each scenario's rules) + `e2e/demos.spec` (each demo played end to end) |
| D09 | PARTIAL | Fresh-session + reset tested; keyboard-only play not recorded per demo |
| D10 | PASS | Demos are pure client state machines: no fetch, upload, AI, notification. Contact only after explicit submit |

## Enquiry delivery and staff

| ID | Result | Evidence / gap |
| --- | --- | --- |
| L01 | PASS | `integration/intake.test` + `e2e/enquiry.spec`: email-only and phone-only accepted |
| L02 | PASS | 400/413/415 checked by hand + `schema.test`; entered text kept on error; notes rendered as plain text |
| L03 | PASS | `intake.test` "concurrent retries with one key create one lead" |
| L04 | PASS | `intake.test`: same key + changed body → 409; new key from same contact → new lead (flagged duplicate) |
| L05 | NOT RUN | Timeout-after-commit not simulated (replay with same key returns the original receipt — tested) |
| L06 | NOT RUN | Storage failure before commit not simulated (insert is one transaction) |
| L07 | PASS | `intake.test` outbox: retries with backoff, blocks after 5, owner retry audited; `/admin/outbox` shows status |
| L08 | PASS | Throttle 5/10 min, closed market 403, cross-origin 403, 8 KB cap; errors name fields only |
| L09 | PASS | Marketing consent off by default (schema default false); browser check: owner recorded a withdrawal → new consent row, button disappears, timeline shows it. The site sends no marketing at all |
| L10 | PARTIAL | "Help me choose" path and prefilled service work; changed-prefill case not automated |
| L11 | NOT RUN | No calendar provider; callback time is stored as a text preference only |
| L12 | PASS | No public lookup route exists; receipt is random and only shown to the submitter |
| A01 | PASS | Anonymous request to all 7 staff pages → 307 to login, no server error (every page calls `requireStaff`, not only the layout); server actions re-check the session |
| A02 | PASS | `leads.test` + browser: sales sees only assigned, 404 on others, no export |
| A03 | PARTIAL | Permission matrix unit-tested for analyst/editor; only owner + sales tried in the browser |
| A04 | PASS | `leads.test` optimistic lock + browser stale-edit conflict |
| A05 | PASS | Owner sees unassigned (filter "بلا مسؤول"); sales sees only assigned; sort "الأقرب موعداً" orders by next-action time, times shown as Jerusalem time (`leads.test` A05) |
| A06 | PARTIAL | Transitions, lost-needs-reason, history with user/time tested; "won with proof" is a note, not a file |
| A07 | PARTIAL | Owner email is a separate outbox job, never counted as a response; possible-duplicate is its own flag, not a stage. Do-not-contact exists only as marketing-consent withdrawal; no general do-not-contact flag |
| A08 | NOT RUN | No live content editing by design (decision 9) |
| A09 | NOT RUN | No lead export by design (decision 10) |
| A10 | PARTIAL | Insights from the DB with small-cell suppression; not compared against a fixture set |

## Marketing and release

| ID | Result | Evidence / gap |
| --- | --- | --- |
| R01 | PARTIAL | Campaign tags allowlisted; canonical has no query. Log redaction not reviewed on a host |
| R02 | PARTIAL | One enquiry = one record (idempotent); no qualified/won events exist. Not run against a real saved record |
| R03 | PASS | No third-party scripts exist; events only after opt-in; enquiry works with events off |
| R04 | PASS | Sitemap (126), robots, OG images per locale, JSON-LD; admin/campaign/receipt URLs absent |
| R05 | NOT RUN | No throttled lab profiling; no field data |
| R06 | PARTIAL | Chromium only. No Safari/Firefox/real devices |
| R07 | PARTIAL | Build, lint, typecheck, unit/integration, e2e all pass locally. Fresh-machine setup not rehearsed |
| R08 | NOT RUN | Needs a Preview environment + backup system |
| R09 | PASS | Brief/private files are outside the repo; mail sink active; Resend off unless two switches set |
| R10 | PASS | `docs/` (this file, release, decisions, route map, owner inputs, Arabic handover + staff guide). No production change |
