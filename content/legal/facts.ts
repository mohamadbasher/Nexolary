/**
 * Approved public facts for the legal pages — the ONE place to fill them in.
 *
 * `null` means "not confirmed yet". On the private preview a null shows as "Not confirmed yet";
 * the release check (`npm run check:legal`, see docs/legal-review.md) refuses a release while any
 * required fact is null, a placeholder, or a behaviour flag says the site does not match the text.
 *
 * Only enter facts the owner has confirmed for publication. Never enter an ID number, a home
 * address, invented names or placeholder text.
 *
 * Owner decision 2026-12-25: the "Site operator" box shows only the business name (Nexolary), the
 * public email and phone, and the date. No legal name, business type, registration number, postal
 * address, data controller, privacy officer, local representative or accessibility coordinator is
 * published. The site only takes enquiries; contracts and invoices carry the legal details privately.
 * This file has no imports so the release check can read it with plain Node.
 */
export type Text = string | { en: string; he: string; ar: string } | null;

export const LEGAL_FACTS = {
  /** Owner and qualified legal review signed off the texts for the approved markets. Set only on their yes. */
  approved: false,

  operator: {
    /** The business name shown in the "Site operator" box (the trading name, not a personal name). */
    name: "Nexolary" as Text,
  },

  contact: {
    email: "info@nexolary.com",
    phoneDisplay: "+972 52-995-0500",
    tel: "+972529950500",
    /** The owner confirmed both are monitored, with cover during absence. */
    monitored: false,
  },

  /** Real approved dates (YYYY-MM-DD) and versions. Never the build date. */
  dates: {
    // Owner's date, given 2026-12-25: effective 1 February 2025 (1/2/2025), version 1.0.
    privacy: { version: "1.0" as Text, effective: "2025-02-01" as Text },
    terms: { version: "1.0" as Text, effective: "2025-02-01" as Text },
    accessibility: { lastUpdated: "2025-02-01" as Text },
  },

  /**
   * Tables that need confirmed facts. While a table is null the page shows a short "will be added" note.
   * Fill them via a reviewed change once the owner and counsel confirm the rows.
   */
  tables: {
    processing: null as Text, // after P07: market, source, data, purpose, legal basis
    recipients: null as Text, // after P15: recipients, roles, countries, safeguards
    retention: null as Text, // after P18: periods by category, backups, exceptions
    rights: null as Text, // after P24: rights and complaint routes
    reviewAndBarriers: null as Text, // after A04: review scope and date, known limitations
    premisesOrRemote: null as Text, // after A08: public reception or remote-only arrangements
  },

  /** The site's behaviour must match what the texts say. Each flag is set only after the code is changed and tested. */
  behaviour: {
    /** P09, P10, U13: visit counting starts OFF and runs only after the visitor turns it on. Done 2026-12-30 (lib/analytics.ts). */
    visitCountingOffByDefault: true,
    /** P12: marketing opt-ins stay hidden and disabled until a channel and wording are approved. Done 2026-12-30 (MARKETING_OPT_IN). */
    marketingDisabledUntilApproved: true,
  },
};

export type LegalFacts = typeof LEGAL_FACTS;
