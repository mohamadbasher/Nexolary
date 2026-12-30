# Future notes (owner decisions, saved for later)

Items the owner chose to do later. Remove an item once it is done (keep the record in `decisions.md`).

## 1. Case studies — real work only (saved 2026-12-22)
- Add 2–3 short case studies: problem → what we built → screenshots → (optional) result.
- Candidates are the owner's own shipped products, each only with that owner's/client's written permission:
  the Dal marketplace app (live in the App Store / Google Play), the Alhelal ordering site, MontiFood.
- Nothing invented: no fake clients, logos, quotes or numbers.
- Where: a "Work" section on the home page (after services) + one page per case study; link from the matching service and industry pages.

## 2. Hero stats — replace with real results (saved 2026-12-22)
- Today the row shows 100% · 17 · 7 · 3 · 5 · ∞ (clean code, services, industries, languages, steps, upgrades). These describe us, not results.
- When real numbers exist, swap in e.g. projects delivered, apps live in the stores, years of experience, average reply time.
- Keep the same old-style row design the owner chose.

## 3. Real project pictures — hero and services (saved 2026-12-22)
- The owner removed the sample screens: no demo pictures until there is a live project to show.
- When one is live and the client agrees: put a real screenshot in the hero (under the call to action, above the stats) and one in the first services card (“Websites & commerce”).
- Use `next/image`, a short alt text in all three languages, and keep the page fast (one image above the fold, the rest lazy).

## 4. Speak to new businesses on every page (suggested 2026-12-23, waiting for the owner)
The owner's main target: people starting a new business, or wanting an iOS/Android app, a website or an online shop. The four service headlines are done (see the updates log). Suggested next, each only on the owner's yes:
- **The rest of those four service pages:** “Who it is for”, “What goes wrong today” and before/after should match the new headlines. The apps page still describes field teams; keep that as a second example.
- **Industries page:**
  - “Product founders” → “New businesses and startups”, moved to first place, in plain words (no “tenants” or “data separation”). Its button should open “Our process”, not the salon booking demo (demo buttons are hidden for now, see #5).
  - “Retailers” → “Online shops and retailers”, second, starting with “start selling online”.
  - Keep the other five lower down.
- **Answer “how much and how long?” without prices:** a short “How it works” box on those pages: call → written proposal with scope, cost and timeline → first version → launch. Saying the first call is free is the owner's decision.
- **“Don't see your industry?” line** under the industry pills, linking to the contact form.
- **Wording:** other text still says “online store(s)” (group description, retail industry, the About “What we do” list). Align it with the new “Online shops” name if wanted.
- **Proof:** see note 1. For app buyers, the live Dal app is the strongest proof.

## 5. Demos — hidden until the rework is done (saved 2026-12-23)
- The owner hid the demos: there is a lot of work to do on them. Nothing about them shows on the site; /demos gives 404.
- **Switch:** `DEMOS_VISIBLE` in `lib/features.ts`. Set it to `true` and build to bring back:
  - the menu and footer links;
  - every demo button and the “Related demo” boxes;
  - the home FAQ question;
  - the /demos pages and their sitemap entries;
  - the 11 paused browser tests.
- **Restore these two texts as well** (they were changed so nothing points to hidden demos):
  - Industries intro, en: “Seven ways in, depending on how your business works. Each one links to a demo and the services that usually fit.” he: «שבע נקודות כניסה לפי אופי העסק. כל אחת מקושרת להדגמה ולשירותים שמתאימים בדרך כלל.» ar: «سبعة مداخل حسب طبيعة عملك. كل مدخل يرتبط بتجربة وبالخدمات المناسبة عادة.»
  - Closed-market notice, en: “…You are welcome to read about our services and try the demos. Enquiries…” he: «…אתם מוזמנים לקרוא על השירותים ולנסות את ההדגמות; פניות…» ar: «…يمكنك قراءة الخدمات وتجربة الأمثلة، وستُفتح…»
- **Points noticed for the rework** (the owner decides the scope):
  - Most demos show business operations: wholesale, field teams, ERP, CRM. The owner's main target is new businesses, apps, websites and online shops (see #4).
  - The “Product founders” industry pointed to the salon booking demo.
  - On the wholesale service page, the demo summary and the “In this demo” note say nearly the same thing.
  - The accessibility statement says a full screen-reader review of the demos has not been done.
- **Legal pages:** privacy and accessibility still mention the demos. Decide at the lawyer review whether to keep that while they are hidden.

## 6. Legal pages — finish the owner's legal package (saved 2026-12-24)
The new texts are on the three legal pages, word for word in all three languages (`content/legal/`). Still open, each waiting for the owner:
- **Facts:** contacts, accessibility arrangements, providers, retention, markets. No personal or registration details: the "Site operator" box shows only Nexolary, the email, the phone and the date (owner decision 2026-12-25). They go in `content/legal/facts.ts`. The list is in [legal-review.md](legal-review.md).
- **Permission for the parts outside the legal pages:**
  - the enquiry-form notices (the marketing box is already hidden, and counting is off by default, since 2026-12-30)
  - a note before WhatsApp links
  - demo notes
  - footer link names
  - deletion jobs
- **Release:** `npm run check:legal` must print READY before these pages go live. Remember that `rebuild-v2` also carries the other pending changes.


## 7. Ads — landing pages built, next steps (saved 2026-12-30)
Ad landing pages for people starting a business are built, in Hebrew, Arabic and English: `/{he|ar|en}/start/apps`, `/start/websites`, `/start/online-shops` (`content/start/`). Each page has: hero with "What you get", "Is this for you?", four steps, "Why Nexolary" (the owner's About cards), "What we'll need from you", six questions and a closing band. No prices; the price question says it comes in the written proposal.
- **Owner reviews the texts** (the Hebrew and Arabic were written by Claude; the English copy is there for the review).
- **Ad links:** add `?src=meta` or `?src=google` to the page address, e.g. `https://nexolary.com/he/start/apps?src=meta`. The enquiry then shows `start-apps-meta` in the admin.
- **Before spending:** enquiry email alerts (Resend), a Nexolary Facebook/Instagram page and ad account, admin password + 2-step login. Ads in Israel only at first.
- **Later:** a "Projects we built" block on these pages once real case studies are approved (#1); a Meta pixel only together with a consent banner and updated privacy text.
