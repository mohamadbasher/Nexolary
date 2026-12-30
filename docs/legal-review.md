# Legal pages — review status (updated 2026-12-25)

**Status: HOLD — not ready to publish.** `npm run check:legal` lists 8 open items: sign-off, contact cover and the six tables. (25 before the operator box was cut down and the dates were set on 2026-12-25; the site has matched P09 and P12 since 2026-12-30.)

**Live anyway since 2026-12-24 at 23:41, at the owner's request (to test on an iPhone).** The cut-down "Site operator" box went live on 2026-12-25. The pages show the draft banner and "Not confirmed yet" markers. The P09 and P12 mismatches were fixed on branch `rebuild-v2` on 2026-12-30 (counting off by default, marketing box hidden); they stay live until that is deployed.

The owner supplied a legal package on 2026-12-24 with new texts for the privacy notice, website terms and accessibility statement, in Arabic, Hebrew and English. The three legal pages on branch `rebuild-v2` now use those texts word for word. The package's private review files, owner worksheet and PDFs were not copied into this repository, because the repository is public.

**Owner decision 2026-12-25 — no personal details in public.** The "Site operator" box shows only the business name (Nexolary), the public email and phone, and the date. These are no longer published or asked for: legal name, business type, country of registration, registration number, postal address, data controller, privacy contact, data protection officer, local representative and accessibility coordinator. The reason: the site only takes enquiries. Contracts, quotes and invoices carry the legal details privately, between the owner and each customer. Two sentences were reworded to match: P01 now says "Nexolary runs this site and is the data controller…" and T01 "Nexolary runs this site." (all three languages). Counsel should confirm this at the review.

The owner allowed work on the legal pages only. The changes the package asks for on other parts of the site are listed below under "Waiting for the owner's permission".

## What was built

| Part | Where |
|---|---|
| Texts in three languages, from the package `copy/*.json`, word for word except P01 and T01 (reworded 2026-12-25, see above) | `content/legal/en.ts`, `he.ts`, `ar.ts` |
| Field labels from the package `fields.json` (labels for the removed rows dropped; "Business name" added) | same files, `fields` |
| The one place for approved public facts (business name, contacts, dates, tables, behaviour flags) | `content/legal/facts.ts` |
| Page layout: H1 title, H2 per group, H3 per item; "Site operator" box first (business name, email, phone, date); tables after P07, P11, P15, P18, P24, A04 and A08 | `ui/LegalPage.tsx` |
| Release check: refuses blank, placeholder or unconfirmed facts, and a site that does not match the text | `lib/legal-release.ts`, `npm run check:legal` |
| Tests | `tests/e2e/legal.spec.ts` (11), `tests/unit/legal.test.ts` (7) |

### Page details
- Internal ids (P01, T01, A01…) are used only as anchors and insertion points. They are never shown.
- The email and phone inside the texts are real links. They read left to right in Arabic and Hebrew. Latin words such as GPC and WCAG are isolated inside right-to-left text.
- An unconfirmed fact shows a yellow "Not confirmed yet" marker. A table that needs confirmed facts shows "This section will be added once the details are confirmed". The draft banner stays until `approved` is set in `facts.ts`.
- Where an item refers to a table, a control or another page, a "See:" link follows it:
  - P10 → Privacy settings
  - P13 → recipients
  - P17 → retention
  - T01 → privacy notice
  - T14 → accessibility statement
- The browser-storage table after P11 is filled from the code (checked 2026-12-24). The site stores five items, all first-party and all essential:
  - cookies `nx_lang` and `nx_market` (12 months)
  - local storage `nx_consent_v1`
  - session storage `nx_enquiry_draft_v1` and `nx_enquiry_attempt_v1`
  - Staff login cookies exist only under /admin. Visitors never get them.
- The "Privacy settings" button under the table opens the same dialog as the footer button.

## Do the texts match the site today?

| Item | The text says | The code today | Result |
|---|---|---|---|
| P02, P03 | Form fields; company, description and tools optional | Same fields in `features/enquiry/EnquiryForm.tsx` | Matches |
| P05 | A person reviews each enquiry | Enquiries go to the staff admin; no automatic processing | Matches the code; the owner confirms the practice |
| P06 | One-way code from the network address limits repeat submissions | SHA-256 of the IP address with a secret salt; rows are deleted after 24 hours (`server/enquiries.ts`) | Matches. Hosting logs belong to Vercel; their retention is not verified |
| P08 | No model training on enquiries | No AI service in the code | Matches the code; provider terms are not verified |
| P09 | Visit counting is off by default | Off until the visitor turns it on in Privacy settings (`lib/analytics.ts`, since 2026-12-30). An older "on" saved during the on-by-default days is not taken as consent | Matches (on branch `rebuild-v2`; live after the next deploy) |
| P09 | Counting excludes messages, form fields, IP addresses and full URLs | Allowlisted names and short values only (`app/api/events/route.ts`, `lib/events.ts`) | Matches |
| P10 | GPC or DNT stops counting | `browserOptedOut()` | Matches |
| P11 | Storage table | 5 items, see above | Matches; table shown |
| P11, T09, A05 | Interactive demos | Demos are hidden for now (`DEMOS_VISIBLE = false`) | Text is ready for when they return |
| P12 | Marketing only with a separate opt-in, with a working way to stop | The marketing box is hidden and the server records "no" for every enquiry (`MARKETING_OPT_IN = false`, since 2026-12-30). No marketing is sent | Matches (on branch `rebuild-v2`; live after the next deploy). Turn it on only with an approved channel, wording and unsubscribe |
| P13–P15 | Recipients, roles, countries, safeguards | Hosting: Vercel (functions in `fra1`, Frankfurt; Vercel is a US company). Database: Neon (Frankfurt). Enquiry emails to the owner stay off in production unless the mail settings are added. The provider of the info@ mailbox is unknown | Table waits for the owner and counsel |
| P14 | WhatsApp gets only generic prefilled text | `content/contact.ts` sends a generic, localised line only | Matches |
| P16 | No sale or sharing for others' marketing | Nothing in the code shares data | Matches the code; the owner confirms |
| **P17, P18** | **Deletion within the periods in the retention table; backups expire** | **No automatic deletion of enquiries or visit counts exists, only the 24-hour throttle rows** | **Periods must be decided, then a deletion job built** |
| P19 | Restricted access, protected connections | HTTPS, security headers and CSP (`next.config`), staff login with roles, two-factor available | Partly checked |
| T03 | A receipt confirms arrival only | The form shows a reference number after saving | Matches. The "one business day" promise needs the owner |
| A03 | Skip link, two-step form with labels and Back, language menu, zoom | All present and covered by tests | Matches |
| A04 | No full conformance audit claimed | Only automated checks so far | Matches |
| Footer | Three legal links and a real Privacy settings button | Present. The link names differ from the package ("Terms of use" vs "Website terms of use") | Names not changed (outside the legal pages) |

## Waiting for the owner's permission

These are parts of the package outside the legal pages:

1. ~~**Visit counting off by default.**~~ Done 2026-12-30 on the owner's go, with the Privacy settings texts (U11–U15, U17–U20; Hebrew and Arabic written by Claude because only the English of these items was kept): Save my choice, Continue without counting, the GPC/DNT message, the saving-failed message and the link to the storage table.
   - Consequence: the visit counts in the admin now come only from visitors who turn counting on.
2. **Enquiry form:**
   - notice before the first field (U01)
   - privacy link on both steps (U02)
   - description hint (U03)
   - new request box text (U04)
   - receipt text (U05)
   - "could not confirm receipt" message (U10)
   - error guidance (U25)
   - ~~hide the marketing box until approved (U06, U07)~~ done 2026-12-30: `MARKETING_OPT_IN = false` in `lib/features.ts`; the server stores "no" whatever is sent
   - closed-market text (U27)
3. **Note before WhatsApp links (U08):** on the contact page, the home page, the footer and the floating button.
4. **Demo pages (hidden now):** the simulation note (U16) and "request a walkthrough" (U24).
5. **Footer link names:** match the package ("Website terms of use", "Accessibility statement").
6. **Automatic deletion jobs:** once retention periods are decided.

## Facts needed from the owner

These fill `content/legal/facts.ts`.

Not needed any more (owner decision 2026-12-25): legal name, business type, country, registration number, postal address, controller, privacy contact, data protection officer, local representative, accessibility coordinator.

1. **Contact:** are info@nexolary.com and +972 52-995-0500 monitored? Who covers during absence? Is "we reply within one business day" realistic?
2. **Accessibility:**
   - Do you receive the public at an office, or work remotely only?
   - Date and scope of a real accessibility check.
3. **Providers:** confirm hosting (Vercel) and database (Neon, Frankfurt).
   - Are enquiry emails turned on?
   - Who hosts the info@ mailbox?
   - Is any copy kept in a CRM, on a phone or with anyone else?
4. **Retention:** how long each kind of record is kept. The package gives starting points for discussion only, not legal periods:
   - 24 hours for the anti-repeat code (already the case)
   - 90 days after an enquiry closes without a project
   - 30 days for ordinary request logs
   - a 14-day backup cycle
5. **Marketing:** do you want it at all now? If not, the package recommends hiding the option.
6. **Markets:** which markets may send commercial enquiries.
   - Today: Israel, the UAE and "Other" are open; Saudi Arabia, Bahrain, Kuwait, Qatar and Oman are closed.
   - The package warns about local trade and data laws in the Gulf. This is a decision for counsel; nothing was changed.
7. ~~**Dates:**~~ done 2026-12-25: effective 1 February 2025, version 1.0 (owner's date). Change the date and raise the version whenever the texts change.

## Questions for counsel
- Which law applies to the operator and each open market? Is registration or notification of the database needed?
- What is the lawful basis per purpose and market? This is the processing table after P07.
- Do transfers to Vercel (US) and any support access abroad need specific safeguards or consent?
- Is it enough to name only the business (Nexolary) with the public email and phone, without a legal name, registration number or address (owner decision 2026-12-25)? Is a data protection officer, a representative or an accessibility coordinator required? The site shows none today.
- What are the complaint routes and rights per market? This is the table after P24.
- Can the UAE remain open for commercial enquiries? What is needed before any Gulf market opens?
- Final review of the three texts in all three languages before the draft banner is removed.

## Manual checks still to do
- Screen readers: NVDA on Windows, VoiceOver on iPhone, TalkBack on Android.
- A full keyboard-only pass, and 200% zoom on every legal page.
- Most cases in the package's acceptance list (`contactTests.csv`) concern the form, privacy settings and the server. They wait for the permission items above.
- Automated tests passing is not proof of accessibility conformance.

## Releasing

- `npm run check:legal` must print **READY** before the legal pages go live. Today it prints **HOLD**.
- Important: the legal pages are on the same branch as the other changes waiting for deploy (services, industries, About). Deploying `rebuild-v2` as it is would publish the new legal pages with "Not confirmed yet" markers.
  - Option 1: fill the facts first.
  - Option 2: ask to keep the old legal pages for that deploy.

## Rollback
- Revert the commit that added the new legal pages (see the updates log). The old texts come back with it.
- No database changes were made.
