# Updates log

Every change to the Nexolary site, newest first.

**How to use this file**
- With every change, add an entry: the date, what was **added / changed / removed**, the commit, and whether it is live.
- Ideas the owner saved for later go in [future-notes.md](future-notes.md). Remove an idea from there once it is done, and record it here.
- The reasons behind design and product choices are in [decisions.md](decisions.md).

**Live status:** nexolary.com serves the new site (v2) since 2026-12-22. The latest deploy was on 2026-12-30 and includes every entry up to and including "Visit counting off by default; marketing box hidden". Later changes are on branch `rebuild-v2` and go live only with the owner's yes (see [release.md](release.md)). Entries written before a deploy may still say "not live yet"; the deploy entry says what went live.

---

## 2026-12-30 — Ad landing pages for apps, websites and online shops (not live yet)
- **Owner's go.** Three landing pages for people starting a business, in Hebrew and Arabic for the ads, plus English for the owner's review:
  - `/he/start/apps`, `/ar/start/apps`, `/en/start/apps`
  - `/he/start/websites`, `/ar/start/websites`, `/en/start/websites`
  - `/he/start/online-shops`, `/ar/start/online-shops`, `/en/start/online-shops`
- **Added:** each page has a hero with "What you get", "Is this for you?" (three situations), "How it works" (four steps), "Why Nexolary" (the owner's four About cards), "What we'll need from you", six common questions and a closing band. Buttons: the enquiry form (service pre-selected) and WhatsApp.
- **No prices, no invented clients or numbers.** The cost question says the price comes in the written proposal after a short conversation.
- **Ad tracking without a pixel:** the form button carries `src=start-apps` (or websites / online-shops). If the ad link adds `?src=meta` or `?src=google`, the enquiry shows `start-apps-meta` etc. in the admin.
- **Hidden from search:** noindex, not in the sitemap, not linked from the menus. Not blocked in robots.txt, so Meta and Google can review them.
- **Copy:** written by Claude in the site's style (Hebrew plural address, Arabic singular, British English); waits for the owner's review.
- **Tests:** 12 new browser tests (every page and language: one H1, noindex, form button, WhatsApp, no sideways scroll on a 320 px phone; ad `src` joined or ignored; not in the sitemap or menus) and 4 unit checks. vitest 103 passed, Playwright 78 passed (11 skipped), sweep 189 checks with 0 problems.
- **Not live yet.** Goes live only with the owner's yes.

## 2026-12-30 — Deployed to nexolary.com (owner's yes)
- **Live now** (Vercel production deployment `nexolary-ovdju5eh5`), from branch `rebuild-v2` at commit `f8f7aff`:
  - legal pages: effective date 1 February 2025, version 1.0
  - visit counting off by default, the new Privacy settings window, and the marketing box hidden
- **Checked after deploy:** Hebrew home, English privacy, Hebrew terms, Arabic accessibility, Hebrew contact and English About answer 200. The English privacy page shows "1 February 2025" and the new Privacy settings buttons. On the live Hebrew home page no visit event is sent before the visitor turns counting on, and the switch starts off.
- The legal pages are still on HOLD (`npm run check:legal`: 8 open items) and keep the draft banner.
- **No database change** was needed.
- **Rollback:** promote the previous production deployment (`nexolary-710721940`) in Vercel.
- **Branch `main`** on GitHub was moved up to match what is live (commit `38d281d`), on the owner's yes.

## 2026-12-30 — Visit counting off by default; marketing box hidden (live since 2026-12-30)
- **Owner's go.** The site now does what the privacy notice says (P09 and P12).
- **Changed:** visit counting is **off until a visitor turns it on** in Privacy settings. Browsers that send GPC or DNT are never counted. An "on" saved before today (when counting was on by default) is not taken as consent.
- **Changed:** the Privacy settings window uses the legal package's texts: "Allow visit counting", **Save my choice**, **Continue without counting**, a **Close** button, the GPC/DNT message, the "could not save" message, the "saved" confirmation and a link to the storage table on the privacy page. Hebrew and Arabic were written by Claude (only the English of these package items was kept); a native-speaker check is still on the list.
- **Removed (hidden):** the optional marketing box on the enquiry form. The server stores "no" for marketing on every enquiry, whatever is sent. Switch: `MARKETING_OPT_IN` in `lib/features.ts`.
- **Changed:** links inside the settings window look like links (it sits in the footer and took the footer's grey style).
- **Changed:** `npm run check:legal` now lists 8 open items (still HOLD): sign-off, contact cover and the six tables.
- **Effect:** the admin's visit counts will now come only from visitors who turn counting on, so they will be much lower. Enquiries are not affected.
- **Tests:** new browser tests (nothing counted by default, old "on" ignored, the settings window, GPC) and an intake check that marketing is stored as "no". vitest 99 passed, Playwright 66 passed (11 skipped, paused demo tests), sweep 189 checks with 0 problems.
- **Not live yet.** Goes live only with the owner's yes.

## 2026-12-25 — Legal pages: effective date 1 February 2025, version 1.0 (live since 2026-12-30)
- **Owner's decision:** the effective date of the privacy notice and the website terms is 1 February 2025 (the owner wrote 1/2/2025, day first), version 1.0. The accessibility statement's "last updated" uses the same date.
- **Changed:** the date row in the "Site operator" box now shows the date in each language (he «1 בפברואר 2025 · 1.0», ar «1 فبراير 2025 · 1.0», en "1 February 2025 · 1.0") instead of "Not confirmed yet". The box has no "Not confirmed yet" markers left; the draft banner stays.
- **Changed:** English legal pages show dates the British way, day first.
- **Changed:** `npm run check:legal` now lists 10 open items instead of 15 (still HOLD): sign-off, contact cover, six tables, and the two behaviour items.
- **Tests:** the browser test checks the date in each language. vitest 99 passed, Playwright 62 passed (11 skipped), sweep 189 checks with 0 problems.
- **Not live yet.** Goes live only with the owner's yes.

## 2026-12-25 — Deployed to nexolary.com (owner's yes)
- **Live now** (Vercel production deployment `nexolary-710721940`), from branch `rebuild-v2` at commit `0e3b776`: the "Site operator" box with only Nexolary, email, phone and date, and the reworded P01 and T01.
- **Checked after deploy:** Hebrew privacy, English terms, Arabic accessibility, Hebrew home and English About answer 200. The live pages show "Business name" and the new wording; "Legal name" and "Correspondence address" are gone.
- The legal pages are still on HOLD (`npm run check:legal`: 15 open items) and keep the draft banner, as before.
- **No database change** was needed.
- **Rollback:** promote the previous production deployment (`nexolary-du04xn6o0`) in Vercel.
- **Branch `main`** on GitHub was moved up to match what is live (commit `763d7d7`), on the owner's yes.

## 2026-12-25 — Legal pages: "Site operator" box cut down to the business name, email, phone and date (not live yet)
- **Owner's decision:** no personal or registration details on the public site. The site only takes enquiries; contracts and invoices carry the legal details privately.
- **Removed** from the box on the privacy, terms and accessibility pages: legal name, business type, country of registration, registration number, postal address, data controller, privacy contact, data protection officer, local representative and accessibility coordinator (also from the accessibility assistance block).
- **Added:** a "Business name" row showing Nexolary (he «שם העסק», ar «الاسم التجاري»).
- **Changed:** two sentences that pointed to "the operator named at the top of this page", in all three languages:
  - P01 (privacy): now "Nexolary runs this site and is the data controller…", with "Our contact details are at the top of this page."
  - T01 (terms): now "Nexolary runs this site."
- **Changed:** the release check no longer asks for the removed details. `npm run check:legal` now lists 15 open items instead of 25 (still HOLD).
- **Tests:** a unit test and a browser test check that the box shows only the business name, email, phone and date.
- **Checks:** tsc, eslint, vitest 99 passed, Playwright 62 passed (11 skipped, paused demo tests), sweep 189 checks with 0 problems.
- **Live since 2026-12-25** (see the deploy entry above).

## 2026-12-24 — Deployed to nexolary.com (owner's request, to test on an iPhone)
- **Live now** (Vercel production deployment `nexolary-du04xn6o0`, 23:41), all from branch `rebuild-v2` at commit `4535e11`:
  - Services menu click opens the Services page, and the Services page redesign
  - Full language review in all three languages
  - Coloured lines between service groups
  - Industries menu click opens the Industries page, and the Industries page redesign
  - New-business headlines and intros on the four service pages, and "Online shops"
  - Demos hidden (/demos answers 404)
  - Brand-gradient titles on About, Services, Industries and Our process
  - About page with the owner's text and four cards (founder section still hidden)
  - Legal pages from the owner's legal package
- **Owner's choice:** the legal pages went live while `npm run check:legal` still says HOLD. They show the draft banner and "Not confirmed yet" markers.
- **Owner's choice:** the owner chose not to change visit counting or the marketing box for now. The new privacy notice says counting is off by default, but on the site it is still on. See [legal-review.md](legal-review.md).
- **Checked after deploy:** Hebrew home, English About, Arabic Services, Hebrew Industries and the three legal pages answer 200; /en/demos answers 404. The new About text and privacy tables are visible on nexolary.com.
- **No database change** was needed.
- **Rollback:** promote the previous production deployment in Vercel.
- **Branch `main`** on GitHub was moved up to match what is live (commit `04ea237`), on the owner's yes.

## 2026-12-24 — Legal pages rebuilt from the owner's legal package (not live yet, release on HOLD)
- **Changed:** the privacy notice, website terms of use and accessibility statement now use the owner's new texts, word for word, in Arabic, Hebrew and English.
  - Privacy: 6 groups, 24 items. Terms: 4 groups, 16 items. Accessibility: 2 groups, 8 items.
  - Group titles are H2 and items are H3. Internal ids are never shown.
- **Added:** an operator card at the top of each page (legal name, status, country, registration, address, email, phone, dates). Every fact not confirmed yet shows "Not confirmed yet"; the email and phone are real links.
- **Added:** a browser-storage table on the privacy page, checked against the code. It lists five first-party, essential items, with a button that opens Privacy settings.
- **Added:** short "will be added once confirmed" notes where the package wants tables that need the owner's and counsel's facts: processing, recipients and transfers, retention, rights, review scope, premises or remote service.
- **Added:** "See:" links from items to the table, control or page they mention.
- **Added:** `content/legal/facts.ts`, the one place for approved public facts.
- **Added:** `npm run check:legal`, a release check that prints HOLD while any fact is missing or a placeholder, or the site does not match the text. Today: HOLD, 25 items. It is a required step in [release.md](release.md); it does not run inside the build.
- **Removed:** the old short legal texts from `content/en.ts`, `he.ts` and `ar.ts`. Only the draft-banner line stays there.
- **Not changed (outside the permission given):** the enquiry form, Privacy settings dialog, footer, WhatsApp links, demos and every other page.
- **Found:** two places where the new text and the site disagree. Both need the owner's permission to fix in code:
  - P09 says visit counting is off by default; today it is on.
  - P12 expects marketing to stay hidden until approved; today the form shows the box.
  - Details in [legal-review.md](legal-review.md).
- **Checked:**
  - Screenshots: English privacy and Hebrew terms on desktop; Arabic accessibility and privacy on a phone.
  - 11 new browser tests cover the nine pages: one H1, headings, lang/dir, no ids, left-to-right links, canonical and alternates, storage table, settings button, same route on language switch, no sideways scroll on a phone.
  - 6 new unit tests.
  - 62 browser tests pass (11 demo tests still paused); 98 unit tests pass; the layout sweep passes with 0 problems.
- **Not live:** on GitHub branch `rebuild-v2` only. The legal pages must not be published until `npm run check:legal` prints READY.

## 2026-12-24 — About page: the owner's text, four principle cards, “Meet the founder” ready (not live yet)
- **Changed:** the About text is now the owner's own text (supplied 2026-12-24), in English, Hebrew and Arabic:
  - The first paragraph is under the title and is also the page's search description.
  - Four paragraphs follow: technology that adapts to your business; from a restaurant menu to a full ERP; three languages and transparent scopes; a long-term partner.
- **Small wording choices:** “e-commerce platforms” became “online shops”, to match the services menu. Card titles use the site's sentence case. Curly apostrophes became straight ones.
- **Removed:** the two old About paragraphs (“We focus on the work between the first enquiry and final delivery…” and the languages and ownership paragraph). Their points are covered by the new text.
- **Added:** four cards under the text, each with an icon:
  - Tailored solutions (workflow icon)
  - Multilingual support (globe)
  - Ownership and transparency (key)
  - Built to scale (growth arrow)
  - They have a screen-reader heading “Our principles”.
- **Added:** a “Meet the founder” heading (he «מי עומד מאחורי Nexolary», ar «من يقف وراء Nexolary») above the founder card. It stays hidden, like the card, until `content/team.ts` has the real photo, name, role and story ([owner-inputs.md](owner-inputs.md) #11).
- **Not changed:** “What we do / What we don't do”, “Roles on a project” and the closing box stay below the cards.
- **Checked:**
  - Screenshots: English and Hebrew on desktop, Arabic on a phone. No sideways scrolling.
  - A new browser test checks the 4 paragraphs and 4 cards in each language, and that the founder block stays hidden.
  - 51 browser tests pass (11 demo tests still paused). 92 unit tests pass. The layout sweep passes with 0 problems.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-24 — Services, Industries and Our process titles in the brand colours (not live yet)
- **Changed:** the page titles of Services, Industries and Our process now use the same violet → cyan gradient as the About page and the home headline. All three languages.
- **Not changed:** single service pages, single industry pages, Contact and the legal pages keep the white title.
- **Checked:**
  - Screenshots: English Services, Hebrew Industries and Arabic Our process on desktop; Arabic Services on a phone.
  - 50 browser tests pass (11 demo tests still paused). The layout sweep passes with 0 problems.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-24 — About page title in the brand colours (not live yet)
- **Changed:** the About page title (“About Nexolary” / «عن Nexolary» / «אודות Nexolary») is now in the brand gradient, violet → cyan, like the home headline. It was plain white.
- **Added:** a `gradTitle` option on the page title block, so other pages can use the same look later if wanted. Only the About page uses it now.
- **Checked:**
  - Screenshots: English and Arabic on desktop, Hebrew on a phone.
  - 50 browser tests pass (11 demo tests still paused). The layout sweep passes with 0 problems.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-23 — Demos hidden while they are reworked (not live yet)
The owner asked to hide the demos until the work on them is finished. One switch controls everything: `DEMOS_VISIBLE` in `lib/features.ts` (now `false`).
- **Removed while hidden:**
  - The “Demos” link in the header, the phone menu and the footer.
  - Every “Try a demo”, “Try the workflow”, “Open the demo” and “All demos” button: service pages, industry pages, the industries and services pages, About, campaign previews and the 404 pages.
  - The “Related demo” box on service and industry pages.
  - The home FAQ question “Are the demos real products?”.
  - The demo on campaign previews.
- **The /demos pages** answer “page not found” (404) and are left out of the sitemap (99 pages instead of 126).
- **Changed (text that pointed to the demos), all three languages:**
  - Industries page intro: “…Each one shows how the work runs and the services that usually fit.” (was “…links to a demo and…”).
  - The closed-market notice no longer says “try the demos”.
- **On industry pages,** “Discuss this workflow” is now the main button.
- **Kept:** all demo code, texts and their unit tests. The legal pages (privacy, accessibility) still mention the demos; their wording is left for the lawyer review.
- **Tests:**
  - **Added:** a browser test proving the demos are fully hidden: the pages give 404, no links or buttons remain, nothing in the sitemap, header, phone menu or FAQ.
  - **Paused:** the 11 browser tests that open the demos; they run again when the switch is turned on.
- **Checked:**
  - 50 browser tests and 92 unit tests pass. The layout sweep passes with 0 problems.
  - Screenshots: a service page, an industry page, the footer and the 404 page.
- **To bring the demos back:** set `DEMOS_VISIBLE = true`, build, and restore the two texts above (the originals are in `future-notes.md` #5).
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-23 — Four service pages now speak to new businesses (not live yet)
The owner's main target is people starting a new business, or wanting an app, a website or an online shop. The headline and the short intro of four service pages were rewritten for them in all three languages. The owner approved the drafts first.
- **Changed (headline and intro):**
  - iOS and Android apps: “Your own iOS and Android app, from idea to launch” (was about field teams).
  - Business websites: “A website that explains your business and makes it easy to reach you”.
  - Online shops: “Your own online shop, with stock, orders and returns in one place”.
  - SaaS products: “Turn your software idea into a real product, one step at a time”.
- **Changed (name):** “E-commerce” is now “Online shops”, and «التجارة الإلكترونية» is now «المتاجر الإلكترونية». Hebrew was already «חנויות אונליין».
- **Where it shows:** the top of each page, its card on the services page, the Services menu, the Google description and the page's search-engine data.
- No new promises: no App Store approval, dates, prices or results. Every line matches what the page already lists as delivered. Arabic speaks to one person; Hebrew uses the site's plural form.
- **Not changed yet:** the rest of these four pages (“Who it is for”, “What goes wrong today”, before/after, the related demo) still describe established businesses. The apps page still describes field teams. This is the suggested next step.
- **Checked:**
  - Screenshots: English, Hebrew and Arabic, on desktop and phone.
  - The Services menu height is unchanged. Its tallest column decides the height.
  - All 59 browser tests, 92 unit tests and the 210-check layout sweep pass.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-23 — Industries page redesign (not live yet)
- **Changed:** the all-industries page (`/industries`) now uses the same layout as the services page:
  - Under the title, one shortcut pill per industry (with its icon) that jumps to its band.
  - One band per industry, alternating light and dark, with the dotted glow and the violet→cyan line between bands.
  - Each band, on one side: the icon, its number, the industry name, the headline and the short intro, a “Learn more” button (the industry page) and a “Try the workflow” link (its demo).
  - On the other side: “The bottleneck” next to “The simplest project that helps”, the four workflow steps, and the services that usually fit (each links to its service page).
  - A closing contact box: “Discuss your workflow”.
- **Removed:** the old plain two-column list of seven cards.
- All text comes from the existing industry pages in the three languages. No new claims or numbers.
- **Added:** a browser test for the new page: 7 pills, 7 bands, the 4 steps, the links, and the lines between bands.
- **Checked:**
  - Screenshots: English and Hebrew on desktop, Arabic on a phone. No sideways scrolling.
  - All 59 browser tests, 92 unit tests and the 210-check layout sweep pass.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-23 — Industries menu click opens the industries page (not live yet)
- **Changed:** clicking “Industries” in the header with the mouse now opens the all-industries page (`/industries`), the same as Services. Hovering still opens the menu. On touch screens and with the keyboard, the menu still opens as before, and its “all industries” link goes to the same page.
- **Changed:** the header tests now open the Industries menu by hover. **Added:** a browser test for the click (Arabic).
- **Checked:** all 58 browser tests pass; the header highlight lands on Industries after the click.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-23 — Coloured lines between the service groups (not live yet)
- **Added:** on the services page, the same thin violet→cyan line that sits under the page title now also separates each service group and the closing contact box. It replaces the faint grey borders there, so they don't double up. The first group has no extra line because the title's line is right above it.
- **Checked:** desktop and phone screenshots (English and Arabic), header and site browser tests, and the 210-check layout sweep all pass.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

## 2026-12-23 — Language review: grammar and wording in all three languages (not live yet)
Based on the owner's review file (Arabic, Hebrew, English; 42 pages each). All ten decisions in it were approved by the owner.
- **Changed (counts):** numbers now take the right singular, dual or plural form in each language:
  - The form error summary: “Please check the following field”, «נא לבדוק את השדה הבא», «يرجى مراجعة الحقل التالي», with the right forms for 2, 3 and more.
  - Shop stock: «נותרה יחידה אחת», «تبقّت قطعة واحدة».
  - The wholesale staff queue: «הזמנה אחת בחשבון הזה ממתינה לבדיקה».
  - This uses a new helper (`lib/plural.ts`) built on the browser's plural rules.
- **Changed (wording):** the review's fixes on the home, about, process, contact and legal pages (legal: wording only, the draft notice stays), all 17 services, 7 industries, 8 demos, the form, the privacy settings and the footer. This includes:
  - The shared support paragraph on every service page.
  - The contact paragraph («سنطرح عليك بعض الأسئلة، ثم نرسل لك عرضًا مخصّصًا…»).
  - The accounts and permissions sentence.
  - One demo notice for all eight demos: no orders, bookings, payments or messages.
- **Changed (owner decisions):**
  - Arabic always speaks to one person (hero: «التكنولوجيا التي ترتقي بأعمالك»).
  - “tailored proposal” / «عرض مخصّص» / «הצעה מותאמת אישית».
  - “Growing companies and sales teams”; “Contractors and field service teams”.
  - Arabic analytics example now says finance.
  - The CRM demo is “Unassigned enquiry” in all three languages.
  - British spelling (catalogue, programme).
  - «قائمة الطعام» instead of «منيو».
  - «احكيلنا عن مشروعك» and the hero headlines are kept.
- **Changed (service pages):** the demo box label is now “In this demo”, and its text no longer repeats “the demo shows”.
- **Changed (demos):**
  - Button names in the instructions match the real buttons (“Reserve for pickup”, “Restore connection”…).
  - Quantity arrows (8 → 6) are now written in words.
  - The assistant's sources show section names in the visitor's language and link to the right section (new anchors on service pages); Arabic lists use «،».
- **Fixed (accessibility):**
  - The booking time buttons have their own label for screen readers (“Appointment time”), separate from “Day”.
  - The hidden anti-spam field is now fully hidden from screen readers and the keyboard (`inert`) and still works.
- **Added:** unit tests for the plural forms, and browser tests for the singular forms, the booking label, the spam field and the assistant sources. Updated the demo tests for the renamed buttons.
- **Checked:** types, lint, 92 unit tests, 57 browser tests and the 210-check layout sweep all pass. Screenshots of the changed spots look right.
- **Not live:** on GitHub branch `rebuild-v2` only; nexolary.com changes after the owner's yes.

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
