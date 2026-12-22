import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { pageMetadata } from "@/lib/seo";
import { CtaBand, Faq, PageHero } from "@/ui/blocks";
import { TERM_ICONS } from "@/ui/icons";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/process", title: d.process.title, description: d.process.intro });
}

export default async function Process({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const p = d.process;
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.nav.process }]} title={p.title} lead={p.intro} />
      <section className="section">
        <div className="container" style={{ display: "grid", gap: 56 }}>
          <ol className="steps">{p.steps.map((s) => <li key={s.t}><h3>{s.t}</h3><p>{s.d}</p></li>)}</ol>
          <div>
            <h2 style={{ marginBottom: 24 }}>{p.ownershipTitle}</h2>
            <div className="grid grid-4">
              {p.ownership.map((o, i) => {
                const Icon = TERM_ICONS[i % TERM_ICONS.length];
                return <div className="card" key={o.t}><span className="icon-tile"><Icon size={22} /></span><h3>{o.t}</h3><p>{o.d}</p></div>;
              })}
            </div>
          </div>
          <div>
            <h2 style={{ marginBottom: 24 }}>{d.home.termsTitle}</h2>
            <Faq items={d.home.terms.map((t) => ({ q: t.t, a: t.d }))} />
          </div>
          <CtaBand title={d.home.contactTitle} text={d.home.contactSub} primary={{ label: d.cta.discuss, href: href(locale, "/contact") }} />
        </div>
      </section>
    </>
  );
}
