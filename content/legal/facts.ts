/**
 * Approved public facts for the legal pages — the ONE place to fill them in.
 *
 * `null` means "not confirmed yet". On the private preview a null shows as "Not confirmed yet";
 * the release check (`npm run check:legal`, see docs/legal-review.md) refuses a release while any
 * required fact is null, a placeholder, or a behaviour flag says the site does not match the text.
 *
 * Only enter facts the owner has confirmed for publication. Never enter an ID number, a home
 * address the owner has not approved, invented names or placeholder text.
 * This file has no imports so the release check can read it with plain Node.
 */
export type Text = string | { en: string; he: string; ar: string } | null;

export const LEGAL_FACTS = {
  /** Owner and qualified legal review signed off the texts for the approved markets. Set only on their yes. */
  approved: false,

  operator: {
    /** Name as registered, or the lawful sole-trader name, that signs contracts. */
    legalName: null as Text,
    /** e.g. sole trader / company — as registered. */
    legalForm: null as Text,
    registeredIn: null as Text,
    /** Business identifier only where the law requires it to be public. Never a personal ID number. */
    registration: null as Text,
    /** Correspondence address the owner approved for publication. */
    postalAddress: null as Text,
    /** Who decides how website data is used, if not the operator above. null = not confirmed; "same" = the operator. */
    controller: null as Text,
  },

  contact: {
    email: "info@nexolary.com",
    phoneDisplay: "+972 52-995-0500",
    tel: "+972529950500",
    /** The owner confirmed both are monitored, with cover during absence. */
    monitored: false,
  },

  privacy: {
    /** Who receives privacy requests (role or team, e.g. "Privacy enquiries, Nexolary"). */
    contact: null as Text,
    /** Data protection officer, only if one is required or appointed. "not-required" once counsel confirms. */
    officer: null as Text,
    /** Local representative, only if required. "not-required" once counsel confirms. */
    representative: null as Text,
  },

  /** Real approved dates (YYYY-MM-DD) and versions. Never the build date. */
  dates: {
    privacy: { version: null as Text, effective: null as Text },
    terms: { version: null as Text, effective: null as Text },
    accessibility: { lastUpdated: null as Text },
  },

  accessibility: {
    /** Coordinator's professional contact, or "not-required" once the duty is assessed. */
    coordinator: null as Text,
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
    /** P09, P10, U13: visit counting starts OFF and runs only after the visitor turns it on. (Today: on by default.) */
    visitCountingOffByDefault: false,
    /** P12: marketing opt-ins stay hidden and disabled until a channel and wording are approved. (Today: shown on the form.) */
    marketingDisabledUntilApproved: false,
  },
};

export type LegalFacts = typeof LEGAL_FACTS;
