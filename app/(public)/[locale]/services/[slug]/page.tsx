import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { SERVICES, industriesForService, isServiceSlug, relatedServices, serviceBySlug } from "@/content/catalog";
import { absolute, jsonLd, pageMetadata } from "@/lib/seo";
import { CtaBand, Faq, PageHero } from "@/ui/blocks";
import { IconArrow, IconCheck } from "@/ui/icons";

type P = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => SERVICES.map((s) => ({ locale, slug: s.slug })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isServiceSlug(slug)) return {};
  const c = getDict(locale).services[slug];
  return pageMetadata({ locale, path: `/services/${slug}`, title: c.title, description: `${c.h1}. ${c.intro}` });
}

export default async function ServicePage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isServiceSlug(slug)) notFound();
  const d = getDict(locale);
  const s = serviceBySlug(slug)!;
  const c = d.services[slug];
  const L = d.service;
  const demo = d.demos[s.demo];
  const contact = href(locale, `/contact?service=${slug}`);
  // Service structured data: no Offer, no price, no rating.
  const ld = {
    "@context": "https://schema.org", "@type": "Service", name: c.title, description: c.intro, serviceType: c.title,
    provider: { "@type": "Organization", name: "Nexolary", url: absolute("") }, url: absolute(href(locale, `/services/${slug}`)), inLanguage: locale,
  };
  return (
    <>
      <PageHero
        locale={locale}
        crumbs={[{ label: d.nav.home, path: "" }, { label: d.nav.services, path: "/services" }, { label: c.title }]}
        eyebrow={`${L.group}: ${d.groups[s.group]}`} title={c.h1} lead={c.intro}
        actions={<>
          <Link href={contact} className="btn btn-mint">{d.cta.discuss} <IconArrow className="arrow" size={18} /></Link>
          {DEMOS_VISIBLE && <Link href={href(locale, `/demos/${s.demo}`)} className="btn btn-ghost-dark">{d.cta.tryDemo}</Link>}
        </>}
      />
      <section className="section">
        <div className="container detail">
          <div>
            <div className="block">
              <div className="facts">
                <div className="fact"><h3>{L.customer}</h3><p>{c.customer}</p></div>
                <div className="fact warn"><h3>{L.failure}</h3><p>{c.failure}</p></div>
              </div>
            </div>
            <div className="block">
              <div className="ba">
                <div className="before"><h3>{L.before}</h3><p>{c.before}</p></div>
                <div className="after"><h3>{L.after}</h3><p>{c.after}</p></div>
              </div>
            </div>
            <div className="block" id="deliverables">
              <h2>{L.deliverables}</h2>
              <ul className="checks">{c.deliverables.map((x) => <li key={x}><IconCheck size={18} /><span>{x}</span></li>)}</ul>
            </div>
            <div className="block">
              <div className="facts">
                <div className="fact"><h3>{L.exception}</h3><p>{c.exception}</p></div>
                <div className="fact"><h3>{L.exclusions}</h3><p>{c.exclusions}</p></div>
                <div className="fact"><h3>{L.prerequisites}</h3><p>{c.prerequisites}</p></div>
                <div className="fact"><h3>{L.acceptance}</h3><p>{c.acceptance}</p></div>
                <div className="fact"><h3>{L.metric}</h3><p>{c.metric}</p></div>
                <div className="fact"><h3>{L.ownership}</h3><p>{L.ownershipText}</p></div>
              </div>
            </div>
            <div className="block">
              <h2>{L.question}</h2>
              <p className="quote-q">{c.question}</p>
            </div>
            <div className="block" id="faq">
              <h2>{L.faq}</h2>
              <Faq items={c.faqs} />
            </div>
          </div>
          <aside className="aside-sticky">
            {DEMOS_VISIBLE && (
              <div className="card">
                <p className="eyebrow">{L.demo}</p>
                <h3>{demo.title}</h3>
                <p>{demo.summary}</p>
                <p className="hint" style={{ marginTop: 10 }}><strong>{L.demoShows}:</strong> {c.demoNote}</p>
                <Link href={href(locale, `/demos/${s.demo}`)} className="btn btn-pine btn-block" style={{ marginTop: 16 }}>{d.cta.openDemo}</Link>
              </div>
            )}
            <div className="card">
              <h3 style={{ fontSize: "1rem" }}>{L.related}</h3>
              <ul className="tags" style={{ marginTop: 10 }}>
                {relatedServices(slug).map((r) => <li key={r}><Link href={href(locale, `/services/${r}`)}>{d.services[r].title}</Link></li>)}
              </ul>
              {industriesForService(slug).length > 0 && <>
                <h3 style={{ fontSize: "1rem", marginTop: 18 }}>{L.industries}</h3>
                <ul className="tags" style={{ marginTop: 10 }}>
                  {industriesForService(slug).map((i) => <li key={i}><Link href={href(locale, `/industries/${i}`)}>{d.industries[i].title}</Link></li>)}
                </ul>
              </>}
            </div>
          </aside>
        </div>
        <div className="container" style={{ marginTop: 64 }}>
          <CtaBand note={d.look.replyPromise} title={L.ctaTitle} text={L.ctaText} primary={{ label: d.cta.proposal, href: contact }} secondary={{ label: d.cta.allServices, href: href(locale, "/services") }} />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(ld) }} />
    </>
  );
}
