# Integrations — status

| Integration | Status | Switch |
| --- | --- | --- |
| Owner email (Resend) | Code ready, **off**. Local sink writes to `dev_mail` table | `MAIL_ADAPTER=resend` + `MAIL_LIVE=1` + `RESEND_API_KEY` + `MAIL_FROM` |
| WhatsApp | `wa.me` links only (visitor opens their own app), including a floating button on every public page with a short generic greeting. Shown only while `CONTACT.whatsapp.verified`. No API, no automation, no personal session | — |
| Analytics | First-party anonymous counts to own database (no cookies, IDs or IP). Off by default; counted only after the visitor turns it on in Privacy settings (since 2026-12-30); GPC/DNT and bots never counted; 400-day retention. Staff view: admin → المؤشرات. No Google/Meta tags. See `docs/events.md` | — |
| Ad pixels | None. Campaign pages exist but no ad accounts touched | Needs owner approval + consent banner update |
| Calendar / callbacks | Not connected. Preference stored as text | Owner picks a provider |
| CRM | Built-in console (`/admin`). No external CRM writes | — |
| Search Console / Business profile | Not touched | Owner |

Every live integration needs the owner's approval and credentials set by the owner in Vercel, never in code.
