# Decisions and deviations from the plan package

| # | Decision | Why | Revisit when |
| --- | --- | --- | --- |
| 1 | Rebuilt on branch `rebuild-v2`; legacy kept as tag `v1-legacy` and folder `nexolary-legacy-v1` | Owner asked to keep the old site | — |
| 2 | Local database is PGlite (embedded Postgres) in `.data/dev`; production uses real Postgres via `DATABASE_URL`. PGlite refuses to run on Vercel | Runs locally with no install and no shared credentials; same SQL dialect as production | — |
| 3 | Tailwind removed; hand-written CSS. Public site uses a dark "glass + glow" theme evolved from v1 (violet→cyan gradient, glass cards, pill buttons), `ui/site.css`. The staff console keeps a light theme (`ui/admin-base.css`) | Owner wanted the v1 feel, modernised; a light console is easier for long work sessions | — |
| 4 | Markets: IL, AE and "other" accept enquiries; SA, BH, KW, QA, OM show an honest "not taking projects here yet" notice and collect nothing | No confirmed ability to serve those markets yet | Owner decision in `content/markets.ts` |
| 5 | No prices, ranges, calculators or currency anywhere public. Enforced by a content test and an e2e visible-text scan | Brief requirement | Never |
| 6 | Demos are client-only state machines with a "sample" label. No network calls, uploads, AI or real notifications | Brief requirement (D10) | — |
| 7 | Owner notifications go through an outbox table; delivered by a local sink unless `MAIL_ADAPTER=resend` **and** `MAIL_LIVE=1` | No real sends without approval | Owner approves Resend |
| 8 | Staff console is Arabic-only | Owner's working language; halves the surface to review | If non-Arabic staff join |
| 9 | Content review = read-only view + JSON export, not live editing | Copy lives in typed files reviewed in git; live CMS adds publication risk (A08) | When non-developers must edit copy |
| 10 | No lead export / bulk download built | Smallest privacy surface (A02/A09) | Owner asks for it |
| 11 | CSP allows `'unsafe-inline'` for scripts/styles | Next.js inline bootstrap without nonces keeps pages static | Move to nonce-based CSP if pages become dynamic anyway |
| 12 | Unknown URLs: `global-not-found` page picks the language from the URL on the client | Next.js multiple root layouts cannot localize a global 404 server-side | Next.js adds locale-aware global 404 |
| 13 | Logo: the company's original logo (from v1) is used everywhere; the proposed mint mark was dropped | Owner asked for the v1 look | Owner supplies a vector (SVG) version of the logo |
| 14 | Contact details (email, phone/WhatsApp) taken from the legacy site, shown but listed as pending owner confirmation | Must not invent contact points | Owner confirms |
| 15 | Local dev creates two fictional staff logins with random passwords in `.data/FIRST-LOGIN.local.txt` (PGlite only) | Lets the owner try the console with no setup | Never in production (`admin:provision` instead) |
| 16 | Callback preference is stored as text only; no slot booking | No connected calendar provider (L11) | Owner picks a calendar tool |
| 17 | Withdrawal of marketing consent is recorded as a new consent row (history kept); the site has no marketing sends at all | L09 | — |
| 18 | Legal pages (privacy, terms, accessibility) are drafts with a visible banner | Need a lawyer's review | Before publishing |
| 19 | Each staff page checks the session itself (`requireStaff`) | Next.js renders layout and page in parallel, so a layout-only check let anonymous requests crash the page on the server | — |
| 20 | Server log prints `NoFallbackError` once per unknown URL | Next.js 16 logging for unmatched dynamic routes; the response is a correct localized 404 | Next.js update |
| 21 | Home page reorganised into short visual sections: hero + live demo + stats, 6 service cards with service chips, 8 demo tiles (swipe row on phones), industry tabs, 5 steps, terms, tech strip, FAQ, contact panel | Owner feedback: too much text, not sorted | — |
| 22 | Hebrew font is Heebo (as in v1); Arabic Noto Sans Arabic; English Inter | Matches the v1 look | — |
| 23 | Header (2026-12-22): Services and Industries open mega menus (hover with a short delay, or click; Escape/outside click close; one open at a time; arrow keys inside). Their overview pages stay reachable from "All services" / "All industries" inside each menu. Phones: accordions in the ☰ drawer | Owner brief: premium navigation without removing any link | — |
| 24 | Full desktop menu from 1280px; below that the ☰ drawer | Under 1280px the logo, menu, language button and CTA no longer fit with breathing room | — |
| 25 | Menu descriptions reuse existing copy: each service's `intro`, each industry's first `intro` sentence; icons are inline SVGs in `ui/icons.tsx` (no new dependency) | No new text to translate or review | — |
| 26 | Language switcher shows native names (עברית · العربية · English, no flags) and remembers the choice in a functional cookie `nx_lang`; only the bare "/" uses it (307 to /ar or /en) | Brief: keep the visitor's language. Every other URL already carries its language | — |
| 27 | Header is transparent at the top and turns to glass after 24px of scroll. The glass is on `::before` so the header is not a backdrop root (menus can blur the page) | Brief: sticky glass navbar without layout shift | — |
| 28 | Hero headline: "Technology that moves / your business forward." (he/ar equivalents, also for Gulf visitors); one CTA "Tell us about your project" (hero only; the header CTA keeps "Discuss a project") | Owner brief | — |
| 29 | Hero grid drifts one cell per cycle (seamless loop) and three soft lights move slowly at the edges; all motion stops with reduced motion | Brief: subtle depth, clean centre | — |
| 30 | Home services section: top light beam, faint grid and slow edge lights; cards with gradient hairline borders, a light that follows the mouse (`ui/Spotlight.tsx`), small "01" number pills; service chips in the brand gradient (fill on hover) | Owner: the section looked plain and should use the logo colours | — |
| 31 | Same design family on every home section, each composed differently: industries (dot field + aurora, gradient-outline tabs), process (rising grid, numbered gradient badges, animated connectors on wide screens), why (diagonal lines, gradient bar that grows on hover), tech (light band, gradient-border pills), FAQ (side grid, gradient "+" and smooth open), contact (slowly rotating gradient border). One shared glow-card style (`.gcard`) and one mouse listener for all; inner pages keep their style; all motion stops with reduced motion | Owner: "let it fit the previous sections, not same exactly, make it different" | — |
