import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { GROUP_ORDER, serviceById } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { CtaBand, PageHero } from "@/ui/blocks";
import { GROUP_ICONS, IconArrow, SERVICE_ICONS } from "@/ui/icons";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/services", title: d.servicesPage.title, description: d.servicesPage.intro });
}

export default async function ServicesIndex({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const L = d.look;
  return (
    <>
      <PageHero
        locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.servicesPage.title }]} title={d.servicesPage.title} lead={d.servicesPage.intro} gradTitle
        actions={
          <ul className="jump-pills" aria-label={d.servicesPage.title}>
            {GROUP_ORDER.map((_, gi) => {
              const Icon = GROUP_ICONS[gi];
              return <li key={gi}><a href={`#g${gi}`}><Icon size={17} />{d.groups[gi]}</a></li>;
            })}
          </ul>
        }
      />
      {GROUP_ORDER.map((ids, gi) => {
        const Icon = GROUP_ICONS[gi];
        return (
          <section
            key={gi} id={`g${gi}`} aria-labelledby={`g${gi}-h`}
            className={`section svc-group fx-sec${gi % 2 ? " section-white" : ""}`} data-side={gi % 2 ? "end" : "start"}
          >
            <div className="section-fx" aria-hidden="true">
              <span className="fx-dots" />
              <span className="ambient sg" />
            </div>
            <div className="container svc-group-grid">
              <header className="svc-group-head">
                <div className="sg-top">
                  <span className="icon-tile big"><Icon size={26} /></span>
                  <span className="gi num" aria-hidden="true">0{gi + 1}</span>
                </div>
                <h2 id={`g${gi}-h`}>{d.groups[gi]}</h2>
                <p>{L.groupDesc[gi]}</p>
              </header>
              <ul className="svc-cards">
                {ids.map((id) => {
                  const s = serviceById(id)!;
                  const c = d.services[s.slug];
                  const SIcon = SERVICE_ICONS[s.slug];
                  return (
                    <li key={id} className="reveal">
                      <Link href={href(locale, `/services/${s.slug}`)} className="gcard svc-card">
                        <span className="icon-tile"><SIcon size={22} /></span>
                        <span className="sc-body">
                          <h3>{c.title}</h3>
                          <p>{c.intro}</p>
                          <span className="link-arrow">{d.cta.learnMore} <IconArrow size={18} /></span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        );
      })}
      <section className="section fx-sec fx-cta">
        <div className="section-fx" aria-hidden="true"><span className="ambient c1" /></div>
        <div className="container">
          <CtaBand note={L.replyPromise} title={d.service.ctaTitle} text={d.service.ctaText} primary={{ label: d.cta.discuss, href: href(locale, "/contact") }} secondary={DEMOS_VISIBLE ? { label: d.cta.tryDemo, href: href(locale, "/demos") } : undefined} />
        </div>
      </section>
    </>
  );
}
