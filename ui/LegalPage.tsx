import { getDict } from "@/content";
import type { Locale } from "@/lib/i18n";
import { PageHero } from "./blocks";
import { IconAlert } from "./icons";

/** Legal drafts. Every page carries a visible "draft for owner and legal review" banner. */
export default function LegalPage({ locale, kind }: { locale: Locale; kind: "privacy" | "terms" | "accessibility" }) {
  const d = getDict(locale);
  const doc = d.legal[kind];
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: doc.title }]} title={doc.title} />
      <section className="section">
        <div className="container">
          <p className="draft-banner" role="note"><IconAlert size={18} /> {d.legal.draft}</p>
          <div className="prose" style={{ maxWidth: 780, marginTop: 32 }}>
            {doc.sections.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                <p>{s.p}</p>
              </section>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
