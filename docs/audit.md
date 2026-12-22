# Audit of the legacy site (v1) — basis for the rebuild

Source: read-only review on 2026-10-31 of the code now saved as tag `v1-legacy`. The live site was not re-captured for this rebuild.

| Finding (v1) | v2 answer |
| --- | --- |
| Contact form was design-only: it sent nothing | Real intake API + database + owner notification outbox + staff console |
| Hebrew only | Hebrew, Arabic, English with hreflang |
| Single page, no service detail | 17 service pages, 7 industry pages, 8 interactive demos |
| No privacy / terms / accessibility pages | Drafts added, marked for legal review |
| No security headers | CSP, HSTS, X-Frame-Options, Referrer-Policy, Permissions-Policy |
| No robots, sitemap, OG image, structured data | Added (sitemap 126 URLs, per-locale OG, Organization/WebSite/Service/BreadcrumbList JSON-LD) |
| `www` served without redirect to apex | Proxy redirects `www` → apex; DNS-level redirect is an owner step |
| Services listed cyber security and QA as standalone offers | Folded into delivery practice (plan: no standalone security/QA pages) |
| No portfolio | Still none — the site shows labelled samples, never fake client work |
