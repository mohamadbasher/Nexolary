import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { INDUSTRIES, industryBySlug, isIndustrySlug } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { CtaBand, Faq, PageHero } from "@/ui/blocks";
import { IconArrow } from "@/ui/icons";

type P = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => INDUSTRIES.map((i) => ({ locale, slug: i.slug })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isIndustrySlug(slug)) return {};
  const c = getDict(locale).industries[slug];
  return pageMetadata({ locale, path: `/industries/${slug}`, title: c.title, description: `${c.h1}. ${c.intro}` });
}

export default async function IndustryPage({ params }: P) {
  const { locale, slug } = await params;
  if (!isLocale(locale) || !isIndustrySlug(slug)) notFound();
  const d = getDict(locale);
  const i = industryBySlug(slug)!;
  const c = d.industries[slug];
  const L = d.industry;
  const contact = href(locale, `/contact?industry=${slug}`);
  return (
    <>
      <PageHero
        locale={locale}
        crumbs={[{ label: d.nav.home, path: "" }, { label: d.nav.industries, path: "/industries" }, { label: c.title }]}
        eyebrow={c.title} title={c.h1} lead={c.intro}
        actions={<>
          {DEMOS_VISIBLE && <Link href={href(locale, `/demos/${i.demo}`)} className="btn btn-mint">{L.demo} <IconArrow className="arrow" size={18} /></Link>}
          <Link href={contact} className={`btn ${DEMOS_VISIBLE ? "btn-ghost-dark" : "btn-mint"}`}>{d.cta.discussWorkflow}{!DEMOS_VISIBLE && <IconArrow className="arrow" size={18} />}</Link>
        </>}
      />
      <section className="section">
        <div className="container detail">
          <div>
            <div className="block">
              <div className="ba">
                <div className="before"><h3>{L.buyer}</h3><p>{c.buyerDay}</p></div>
                <div className="before"><h3>{L.operator}</h3><p>{c.operatorDay}</p></div>
              </div>
            </div>
            <div className="block">
              <div className="fact warn"><h3>{L.bottleneck}</h3><p style={{ fontSize: "1.1rem", color: "var(--ink)" }}>{c.bottleneck}</p></div>
            </div>
            <div className="block">
              <h2>{L.timeline}</h2>
              <ol className="timeline light">{c.timeline.map((s) => <li key={s}>{s}</li>)}</ol>
            </div>
            <div className="block">
              <div className="ba">
                <div className="after"><h3>{L.simplest}</h3><p>{c.simplest}</p></div>
                <div className="before"><h3>{L.caveat}</h3><p>{c.caveat}</p></div>
              </div>
            </div>
            <div className="block">
              <h2>{L.faq}</h2>
              <Faq items={c.faqs} />
            </div>
          </div>
          <aside className="aside-sticky">
            {DEMOS_VISIBLE && (
              <div className="card">
                <p className="eyebrow">{L.demo}</p>
                <h3>{d.demos[i.demo].title}</h3>
                <p>{d.demos[i.demo].summary}</p>
                <Link href={href(locale, `/demos/${i.demo}`)} className="btn btn-pine btn-block" style={{ marginTop: 16 }}>{d.cta.openDemo}</Link>
              </div>
            )}
            <div className="card">
              <h3 style={{ fontSize: "1rem" }}>{L.services}</h3>
              <ul className="svc-list" style={{ marginTop: 8 }}>
                {i.services.map((s) => (
                  <li key={s}><Link href={href(locale, `/services/${s}`)}><span className="t">{d.services[s].title}</span><IconArrow size={18} /></Link></li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <div className="container" style={{ marginTop: 64 }}>
          <CtaBand note={d.look.replyPromise} title={L.ctaTitle} primary={{ label: d.cta.discussWorkflow, href: contact }} secondary={{ label: d.cta.allIndustries, href: href(locale, "/industries") }} />
        </div>
      </section>
    </>
  );
}
