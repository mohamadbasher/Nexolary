# Integrations — status

| Integration | Status | Switch |
| --- | --- | --- |
| Owner email (Resend) | Code ready, **off**. Local sink writes to `dev_mail` table | `MAIL_ADAPTER=resend` + `MAIL_LIVE=1` + `RESEND_API_KEY` + `MAIL_FROM` |
| WhatsApp | `wa.me` link only (visitor opens their own app). No API, no automation, no personal session | — |
| Analytics | First-party events to own database, consent-gated. No Google/Meta tags | — |
| Ad pixels | None. Campaign pages exist but no ad accounts touched | Needs owner approval + consent banner update |
| Calendar / callbacks | Not connected. Preference stored as text | Owner picks a provider |
| CRM | Built-in console (`/admin`). No external CRM writes | — |
| Search Console / Business profile | Not touched | Owner |

Every live integration needs the owner's approval and credentials set by the owner in Vercel, never in code.
