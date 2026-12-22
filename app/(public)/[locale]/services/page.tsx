import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { GROUP_ORDER, serviceById } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { CtaBand, PageHero } from "@/ui/blocks";
import { GROUP_ICONS, IconArrow } from "@/ui/icons";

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
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.servicesPage.title }]} title={d.servicesPage.title} lead={d.servicesPage.intro} />
      <section className="section">
        <div className="container stack" style={{ display: "grid", gap: 48 }}>
          {GROUP_ORDER.map((ids, gi) => {
            const Icon = GROUP_ICONS[gi];
            return (
              <section key={gi} aria-labelledby={`g${gi}`}>
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
                  <span className="icon-tile" style={{ marginBottom: 0 }}><Icon size={22} /></span>
                  <h2 id={`g${gi}`} style={{ fontSize: "1.5rem" }}>{d.groups[gi]}</h2>
                </div>
                <div className="grid grid-3">
                  {ids.map((id) => {
                    const s = serviceById(id)!;
                    const c = d.services[s.slug];
                    return (
                      <Link key={id} href={href(locale, `/services/${s.slug}`)} className="card card-link">
                        <h3>{c.title}</h3>
                        <p>{c.intro}</p>
                        <p style={{ marginTop: 12 }}><span className="link-arrow">{d.cta.learnMore} <IconArrow size={18} /></span></p>
                      </Link>
                    );
                  })}
                </div>
              </section>
            );
          })}
          <CtaBand note={d.look.replyPromise} title={d.service.ctaTitle} text={d.service.ctaText} primary={{ label: d.cta.discuss, href: href(locale, "/contact") }} secondary={{ label: d.cta.tryDemo, href: href(locale, "/demos") }} />
        </div>
      </section>
    </>
  );
}
