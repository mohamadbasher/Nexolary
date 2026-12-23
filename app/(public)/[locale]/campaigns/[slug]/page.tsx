import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { CAMPAIGNS } from "@/content/campaigns";
import { MARKETS } from "@/content/markets";
import { pageMetadata } from "@/lib/seo";
import { Faq, HeroFx } from "@/ui/blocks";
import { IconArrow, IconCheck } from "@/ui/icons";
import DemoView from "@/features/demos/DemoView";

type P = { params: Promise<{ locale: string; slug: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return CAMPAIGNS.map((c) => ({ locale: c.locale, slug: c.slug }));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, slug } = await params;
  const c = CAMPAIGNS.find((x) => x.slug === slug && x.locale === locale);
  if (!c || !isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: `/campaigns/${slug}`, title: d.industries[c.industry].h1, description: d.industries[c.industry].intro, noindex: true });
}

export default async function CampaignPage({ params }: P) {
  const { locale, slug } = await params;
  const c = CAMPAIGNS.find((x) => x.slug === slug && x.locale === locale);
  if (!c || !isLocale(locale)) notFound();
  const d = getDict(locale);
  const ind = d.industries[c.industry];
  const svc = d.services[c.service];
  const open = MARKETS[c.market].intake === "open";
  const contact = href(locale, `/contact?service=${c.service}&industry=${c.industry}&src=${c.slug}`);
  return (
    <>
      <section className="hero">
        <HeroFx />
        <div className="container hero-grid">
          <div>
            <p className="chip chip-warn" style={{ marginBottom: 16 }} data-testid="campaign-badge">{d.campaign.badge} · {d.markets[c.market]}</p>
            <h1>{ind.h1}</h1>
            <p className="sub">{ind.intro}</p>
            <div className="hero-actions">
              {open ? <Link href={contact} className="btn btn-mint">{d.cta.discussWorkflow} <IconArrow className="arrow" size={18} /></Link>
                : <p className="notice warn" style={{ maxWidth: 520 }}>{d.form.marketClosed}</p>}
              {DEMOS_VISIBLE && <a href="#try" className="btn btn-ghost-dark">{d.cta.tryDemo}</a>}
            </div>
          </div>
          <div className="card" style={{ color: "var(--ink)" }}>
            <h2 style={{ fontSize: "1.1rem", marginBottom: 12 }}>{svc.title}</h2>
            <ul className="checks">{svc.deliverables.slice(0, 4).map((x) => <li key={x}><IconCheck size={18} /><span>{x}</span></li>)}</ul>
          </div>
        </div>
      </section>
      <section className="section" id="try">
        <div className="container" style={{ display: "grid", gap: 32 }}>
          <div className="ba">
            <div className="before"><h3>{d.service.before}</h3><p>{svc.before}</p></div>
            <div className="after"><h3>{d.service.after}</h3><p>{svc.after}</p></div>
          </div>
          {DEMOS_VISIBLE && <DemoView id={c.demo} locale={locale} t={d.demo} cta={d.cta.discussWorkflow} service={c.service} />}
          <div>
            <h2 style={{ marginBottom: 16 }}>{d.campaign.objections}</h2>
            <Faq items={[...svc.faqs, ...ind.faqs]} />
          </div>
        </div>
      </section>
    </>
  );
}
