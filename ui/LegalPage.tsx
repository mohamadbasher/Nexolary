import Link from "next/link";
import type { ReactNode } from "react";
import { getDict } from "@/content";
import { getLegal } from "@/content/legal";
import { LEGAL_FACTS, type Text } from "@/content/legal/facts";
import type { LegalContent, LegalFields, LegalKind } from "@/content/legal/types";
import { href, type Locale } from "@/lib/i18n";
import { PageHero } from "./blocks";
import { IconAlert } from "./icons";
import LegalSettingsButton from "./LegalSettingsButton";

/**
 * Privacy notice, website terms and accessibility statement, from the owner's legal package (content/legal/).
 * Group titles are H2 and item headings H3. Confirmed facts come from content/legal/facts.ts; anything not
 * confirmed shows a "Not confirmed yet" marker and keeps the draft banner — `npm run check:legal` blocks a
 * release in that state. Internal ids (P01…) are only used as anchors and insertion points, never shown.
 */
type Insert = "processing" | "storage" | "recipients" | "retention" | "rights" | "review" | "premises" | "assistance";

/** What goes right after an item (the package's requiredInserts). */
const AFTER: Record<string, Insert[]> = {
  P07: ["processing"], P11: ["storage"], P15: ["recipients"], P18: ["retention"], P24: ["rights"],
  A04: ["review"], A08: ["premises", "assistance"],
};

/** Items whose text refers to a table, a control or another page: a direct link follows the paragraph. */
type Ref = { label: keyof LegalFields } & ({ anchor: string } | { path: string });
const SEE: Record<string, Ref[]> = {
  P10: [{ anchor: "privacy-settings", label: "settings" }],
  P13: [{ anchor: "recipients", label: "recipient" }],
  P17: [{ anchor: "retention", label: "retentionRegister" }],
  T01: [{ path: "/privacy", label: "privacy" }],
  T14: [{ path: "/accessibility", label: "accessibility" }],
};

const PENDING_TABLES: Record<Exclude<Insert, "storage" | "assistance">, { fact: keyof typeof LEGAL_FACTS.tables; title: (f: LegalFields) => string }> = {
  processing: { fact: "processing", title: (f) => f.processingRegister },
  recipients: { fact: "recipients", title: (f) => f.recipient },
  retention: { fact: "retention", title: (f) => f.retentionRegister },
  rights: { fact: "rights", title: (f) => f.rightsRoutes },
  review: { fact: "reviewAndBarriers", title: (f) => `${f.reviewScope} · ${f.limitations}` },
  premises: { fact: "premisesOrRemote", title: (f) => `${f.premises} · ${f.remoteHelp}` },
};

const C = LEGAL_FACTS.contact;
const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const CONTACT_RE = new RegExp(`(${escapeRe(C.email)})|(${escapeRe(C.phoneDisplay)})`, "g");

const Email = () => <a href={`mailto:${C.email}`} dir="ltr" className="ltr"><bdi>{C.email}</bdi></a>;
const Phone = () => <a href={`tel:${C.tel}`} dir="ltr" className="ltr num"><bdi>{C.phoneDisplay}</bdi></a>;

/** Isolates Latin runs (GPC, WCAG 2.2, Nexolary…) inside Arabic and Hebrew text. */
function isolate(s: string, rtl: boolean, key: string): ReactNode[] {
  if (!rtl) return [s];
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of s.matchAll(/[A-Za-z][A-Za-z0-9.\- ]*[A-Za-z0-9]|[A-Za-z]/g)) {
    if (m.index > last) out.push(s.slice(last, m.index));
    out.push(<bdi key={`${key}-${m.index}`}>{m[0]}</bdi>);
    last = m.index + m[0].length;
  }
  if (last < s.length) out.push(s.slice(last));
  return out;
}

/** Package text as plain text: the published email and phone become left-to-right links. No HTML is injected. */
function rich(text: string, rtl: boolean): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(CONTACT_RE)) {
    if (m.index > last) out.push(...isolate(text.slice(last, m.index), rtl, `t${last}`));
    out.push(m[1] ? <Email key={`e${m.index}`} /> : <Phone key={`p${m.index}`} />);
    last = m.index + m[0].length;
  }
  if (last < text.length) out.push(...isolate(text.slice(last), rtl, `t${last}`));
  return out;
}

function textOf(v: Text, locale: Locale): string | null {
  if (v === null) return null;
  return typeof v === "string" ? v : v[locale];
}

function formatDate(v: string, locale: Locale): string {
  const d = new Date(`${v}T12:00:00Z`);
  return Number.isNaN(d.getTime()) ? v : new Intl.DateTimeFormat(`${locale}-u-nu-latn`, { dateStyle: "long", timeZone: "UTC" }).format(d);
}

/** A row with a ready value (a link, for instance). */
function row(label: string, node: ReactNode) {
  return (
    <div key={label}>
      <dt>{label}</dt>
      <dd>{node}</dd>
    </div>
  );
}

/** A row from content/legal/facts.ts: null shows the pending marker; "not-required" and "same" hide the row. */
function factRow(label: string, v: Text, L: LegalContent, locale: Locale, opts: { date?: boolean; version?: Text } = {}) {
  const t = textOf(v, locale);
  if (t === "not-required" || t === "same") return null;
  if (t === null) return row(label, <span className="legal-pending-mark">{L.pending}</span>);
  const version = textOf(opts.version ?? null, locale);
  return row(label, opts.date ? <span className="num">{formatDate(t, locale)}{version ? ` · ${version}` : ""}</span> : t);
}

function FactsCard({ kind, L, locale }: { kind: LegalKind; L: LegalContent; locale: Locale }) {
  const f = L.fields;
  const o = LEGAL_FACTS.operator;
  const dates = LEGAL_FACTS.dates;
  const rows = [
    factRow(f.legalName, o.legalName, L, locale),
    factRow(f.legalForm, o.legalForm, L, locale),
    factRow(f.registeredIn, o.registeredIn, L, locale),
    factRow(f.registration, o.registration, L, locale),
    factRow(f.postalContact, o.postalAddress, L, locale),
    row(f.businessEmail, <Email />),
    row(f.businessPhone, <Phone />),
  ];
  if (kind === "privacy") {
    rows.push(
      factRow(f.controller, o.controller, L, locale),
      factRow(f.privacyContact, LEGAL_FACTS.privacy.contact, L, locale),
      factRow(f.officer, LEGAL_FACTS.privacy.officer, L, locale),
      factRow(f.representative, LEGAL_FACTS.privacy.representative, L, locale),
    );
  }
  if (kind === "accessibility") rows.push(factRow(f.coordinator, LEGAL_FACTS.accessibility.coordinator, L, locale));
  if (kind === "privacy" || kind === "terms") rows.push(factRow(f.effectiveDate, dates[kind].effective, L, locale, { date: true, version: dates[kind].version }));
  else rows.push(factRow(f.lastUpdated, dates.accessibility.lastUpdated, L, locale, { date: true }));
  return (
    <section className="legal-facts card" aria-labelledby="legal-operator">
      <h2 id="legal-operator">{f.operator}</h2>
      <dl>{rows}</dl>
    </section>
  );
}

function StorageTable({ L, rtl }: { L: LegalContent; rtl: boolean }) {
  const f = L.fields;
  return (
    <div className="legal-insert" id="storage">
      <h3 id="storage-title">{f.browserInventory}</h3>
      <div className="legal-table-wrap" role="region" aria-labelledby="storage-title" tabIndex={0}>
        <table className="legal-table">
          <thead>
            <tr><th scope="col">{f.storageKey}</th><th scope="col">{f.technology}</th><th scope="col">{f.provider}</th><th scope="col">{f.purpose}</th><th scope="col">{f.category}</th><th scope="col">{f.duration}</th></tr>
          </thead>
          <tbody>
            {L.storage.map((s) => (
              <tr key={s.key}>
                <th scope="row"><code dir="ltr"><bdi>{s.key}</bdi></code></th>
                <td>{s.technology}</td>
                <td>{isolate(L.provider, rtl, s.key)}</td>
                <td>{s.purpose}</td>
                <td>{L.essential}</td>
                <td>{s.duration}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p id="privacy-settings" className="legal-settings"><LegalSettingsButton label={f.settings} /></p>
    </div>
  );
}

function Assistance({ L, locale }: { L: LegalContent; locale: Locale }) {
  const f = L.fields;
  return (
    <div className="legal-insert" id="assistance">
      <h3>{f.accessContact}</h3>
      <dl className="legal-dl">
        {row(f.businessEmail, <Email />)}
        {row(f.businessPhone, <Phone />)}
        {factRow(f.coordinator, LEGAL_FACTS.accessibility.coordinator, L, locale)}
      </dl>
    </div>
  );
}

function InsertBlock({ what, L, locale, rtl }: { what: Insert; L: LegalContent; locale: Locale; rtl: boolean }) {
  if (what === "storage") return <StorageTable L={L} rtl={rtl} />;
  if (what === "assistance") return <Assistance L={L} locale={locale} />;
  const p = PENDING_TABLES[what];
  const value = textOf(LEGAL_FACTS.tables[p.fact], locale);
  return (
    <div className="legal-insert" id={what}>
      <h3>{p.title(L.fields)}</h3>
      {value ? <p>{value}</p> : <p className="legal-pending">{L.pendingSection}</p>}
    </div>
  );
}

export default function LegalPage({ locale, kind }: { locale: Locale; kind: LegalKind }) {
  const d = getDict(locale);
  const L = getLegal(locale);
  const doc = L[kind];
  const rtl = locale !== "en";
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: doc.title }]} title={doc.title} />
      <section className="section">
        <div className="container legal">
          {!LEGAL_FACTS.approved && <p className="draft-banner" role="note"><IconAlert size={18} /> {d.legal.draft}</p>}
          <FactsCard kind={kind} L={L} locale={locale} />
          <div className="prose legal-body">
            {doc.groups.map((g, gi) => (
              <section key={g.title} aria-labelledby={`g${gi + 1}`}>
                <h2 id={`g${gi + 1}`}>{g.title}</h2>
                {g.items.map((it) => (
                  <div key={it.id} id={it.id.toLowerCase()} className="legal-item">
                    <h3>{it.heading}</h3>
                    <p>{rich(it.text, rtl)}</p>
                    {SEE[it.id] && (
                      <p className="legal-see">
                        {L.see}{" "}
                        {SEE[it.id].map((r) => ("anchor" in r
                          ? <a key={r.label} href={`#${r.anchor}`}>{L.fields[r.label]}</a>
                          : <Link key={r.label} href={href(locale, r.path)}>{L.fields[r.label]}</Link>))}
                      </p>
                    )}
                    {AFTER[it.id]?.map((w) => <InsertBlock key={w} what={w} L={L} locale={locale} rtl={rtl} />)}
                  </div>
                ))}
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
