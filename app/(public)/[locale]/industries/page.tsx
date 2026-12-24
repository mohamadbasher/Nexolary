import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { INDUSTRIES } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { CtaBand, PageHero } from "@/ui/blocks";
import { INDUSTRY_ICONS, IconArrow } from "@/ui/icons";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/industries", title: d.industriesPage.title, description: d.industriesPage.intro });
}

/** Same layout as the services page: jump pills under the title, then one band per industry
 *  (title on one side; the bottleneck, the first step, the workflow and the fitting services on the other). */
export default async function IndustriesIndex({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const L = d.industry;
  return (
    <>
      <PageHero
        locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.industriesPage.title }]} title={d.industriesPage.title} lead={d.industriesPage.intro} gradTitle
        actions={
          <ul className="jump-pills" aria-label={d.industriesPage.title}>
            {INDUSTRIES.map((i) => {
              const Icon = INDUSTRY_ICONS[i.slug];
              return <li key={i.slug}><a href={`#${i.slug}`}><Icon size={17} />{d.industries[i.slug].title}</a></li>;
            })}
          </ul>
        }
      />
      {INDUSTRIES.map((i, n) => {
        const c = d.industries[i.slug];
        const Icon = INDUSTRY_ICONS[i.slug];
        return (
          <section
            key={i.slug} id={i.slug} aria-labelledby={`${i.slug}-h`}
            className={`section svc-group fx-sec${n % 2 ? " section-white" : ""}`} data-side={n % 2 ? "end" : "start"}
          >
            <div className="section-fx" aria-hidden="true">
              <span className="fx-dots" />
              <span className="ambient sg" />
            </div>
            <div className="container svc-group-grid">
              <header className="svc-group-head">
                <div className="sg-top">
                  <span className="icon-tile big"><Icon size={26} /></span>
                  <span className="gi num" aria-hidden="true">0{n + 1}</span>
                </div>
                <h2 id={`${i.slug}-h`}>{c.title}</h2>
                <p className="ix-lead">{c.h1}</p>
                <p>{c.intro}</p>
                <div className="ix-actions">
                  <Link href={href(locale, `/industries/${i.slug}`)} className="btn btn-mint btn-sm">{d.cta.learnMore} <IconArrow className="arrow" size={17} /></Link>
                  {DEMOS_VISIBLE && <Link href={href(locale, `/demos/${i.demo}`)} className="link-arrow">{L.demo} <IconArrow size={17} /></Link>}
                </div>
              </header>
              <div className="ix-body">
                <div className="ba reveal">
                  <div className="before"><h3>{L.bottleneck}</h3><p>{c.bottleneck}</p></div>
                  <div className="after"><h3>{L.simplest}</h3><p>{c.simplest}</p></div>
                </div>
                <div className="gcard ix-flow reveal">
                  <h3>{L.timeline}</h3>
                  <ol className="ix-steps">{c.timeline.map((s) => <li key={s}>{s}</li>)}</ol>
                </div>
                <div className="ix-fit reveal">
                  <h3>{L.services}</h3>
                  <ul className="svc-chips">
                    {i.services.map((s) => <li key={s}><Link href={href(locale, `/services/${s}`)}><span>{d.services[s].title}</span></Link></li>)}
                  </ul>
                </div>
              </div>
            </div>
          </section>
        );
      })}
      <section className="section fx-sec fx-cta">
        <div className="section-fx" aria-hidden="true"><span className="ambient c1" /></div>
        <div className="container">
          <CtaBand note={d.look.replyPromise} title={L.ctaTitle} text={d.service.ctaText} primary={{ label: d.cta.discuss, href: href(locale, "/contact") }} secondary={DEMOS_VISIBLE ? { label: d.cta.tryDemo, href: href(locale, "/demos") } : undefined} />
        </div>
      </section>
    </>
  );
}
