/**
 * Release check for the legal pages. Returns the list of problems that block publishing them;
 * an empty list means the approved facts are complete. Used by `npm run check:legal` and the unit tests.
 * No imports on purpose: the script runs it with plain Node.
 */
type Text = string | { en: string; he: string; ar: string } | null;

/** Values that look like drafts or placeholders, in any of the three languages. */
const DUMMY = /\b(tbd|tba|todo|xxx+|lorem|ipsum|example|placeholder|dummy|test|n\/a|0000)\b|\?\?|לא ידוע|טרם|غير معروف|لاحقًا/i;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

function texts(v: Text): string[] {
  if (v === null) return [];
  return typeof v === "string" ? [v] : [v.en, v.he, v.ar];
}

export function legalReleaseProblems(f: {
  approved: boolean;
  operator: Record<string, Text>;
  contact: { email: string; phoneDisplay: string; tel: string; monitored: boolean };
  privacy: Record<string, Text>;
  dates: { privacy: { version: Text; effective: Text }; terms: { version: Text; effective: Text }; accessibility: { lastUpdated: Text } };
  accessibility: Record<string, Text>;
  tables: Record<string, Text>;
  behaviour: Record<string, boolean>;
}): string[] {
  const out: string[] = [];
  const need = (path: string, v: Text) => {
    if (v === null) return out.push(`${path}: not confirmed`);
    const all = texts(v);
    if (all.some((s) => !s.trim())) return out.push(`${path}: blank`);
    if (all.some((s) => DUMMY.test(s))) out.push(`${path}: looks like a placeholder`);
  };
  const date = (path: string, v: Text) => {
    need(path, v);
    if (typeof v === "string" && !DATE.test(v)) out.push(`${path}: use YYYY-MM-DD`);
  };

  if (!f.approved) out.push("approved: owner and legal sign-off not recorded");
  for (const [k, v] of Object.entries(f.operator)) need(`operator.${k}`, v);
  if (!f.contact.monitored) out.push("contact.monitored: owner has not confirmed the email and phone are monitored");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.contact.email)) out.push("contact.email: invalid");
  if (f.contact.tel.replace(/\D/g, "") !== f.contact.phoneDisplay.replace(/\D/g, "")) out.push("contact: phone display and tel differ");
  for (const [k, v] of Object.entries(f.privacy)) need(`privacy.${k}`, v);
  need("dates.privacy.version", f.dates.privacy.version);
  date("dates.privacy.effective", f.dates.privacy.effective);
  need("dates.terms.version", f.dates.terms.version);
  date("dates.terms.effective", f.dates.terms.effective);
  date("dates.accessibility.lastUpdated", f.dates.accessibility.lastUpdated);
  for (const [k, v] of Object.entries(f.accessibility)) need(`accessibility.${k}`, v);
  for (const [k, v] of Object.entries(f.tables)) need(`tables.${k}`, v);
  for (const [k, v] of Object.entries(f.behaviour)) if (!v) out.push(`behaviour.${k}: the site does not yet do what the text says`);
  return out;
}
