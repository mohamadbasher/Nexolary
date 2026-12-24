/** Shape of the legal pages content (privacy notice, website terms, accessibility statement) in one language. */
export type LegalItem = { id: string; heading: string; text: string };
export type LegalDoc = { title: string; groups: { title: string; items: LegalItem[] }[] };
export type LegalKind = "privacy" | "terms" | "accessibility";

/** Field labels from the owner's legal package (fields.json), used for the facts card and the tables. */
export type LegalFields = Record<
  | "operator" | "controller" | "legalName" | "legalForm" | "registeredIn" | "registration" | "postalContact"
  | "businessEmail" | "businessPhone" | "privacyContact" | "officer" | "representative" | "effectiveDate" | "lastUpdated"
  | "processingRegister" | "market" | "source" | "data" | "purpose" | "lawfulGround" | "outsideOrigin" | "recipient"
  | "processingCountries" | "safeguards" | "browserInventory" | "storageKey" | "technology" | "provider" | "category"
  | "duration" | "starts" | "retentionRegister" | "endAction" | "exception" | "backups" | "settings" | "rightsRoutes"
  | "accessContact" | "coordinator" | "contactMethods" | "premises" | "remoteHelp" | "reviewScope" | "limitations"
  | "privacy" | "terms" | "accessibility" | "close" | "necessaryOnly" | "enabled" | "disabled" | "send" | "withdraw" | "error",
  string
>;

/** One item the site stores in the browser (checked in the code, see docs/legal-review.md). */
export type StorageRow = { key: string; technology: string; purpose: string; duration: string };

export type LegalContent = Record<LegalKind, LegalDoc> & {
  fields: LegalFields;
  /** Shown in place of a fact the owner has not confirmed yet (private preview only; the release check blocks it). */
  pending: string;
  /** Shown in place of a table that needs confirmed facts. */
  pendingSection: string;
  see: string;
  essential: string;
  provider: string;
  storage: StorageRow[];
};
