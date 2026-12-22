# Events

First-party only. No third-party pixels, tags or analytics scripts are loaded.

| Event | Fired when | Stored fields |
| --- | --- | --- |
| `demo_start` | A sample demo is started | event name + allowlisted dimensions (below) |
| `demo_complete` | A demo reaches its final state | same |
| `brief_start` | Step 1 of the enquiry form is touched | same |
| `contact_click` | Email / phone / WhatsApp link clicked | same |

Allowlisted dimensions: locale, market, serviceId, industryId, demoId, campaign, channel, variant, device class (phone/tablet/desktop). Never free text, contact details or URLs.

Rules:
- The name list lives in `lib/events.ts`; `/api/events` rejects anything else.
- Query strings are not stored; only allowlisted `utm_*`-style campaign tags from `content/campaigns.ts`.
- Events are sent only after the visitor turns on "Anonymous usage statistics" (`ConsentButton`, stored in localStorage `nx_consent_v1`). Enquiries work with measurement off.
- An enquiry is recorded server-side once (idempotency key), never inferred from clicks.
- No "qualified" or "won" event is emitted by the site; those are staff stages in the console.
