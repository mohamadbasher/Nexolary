import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { DEMOS, DEMO_IDS, isDemoId } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/ui/blocks";
import DemoView from "@/features/demos/DemoView";
import DemoCard from "@/features/demos/DemoCard";

type P = { params: Promise<{ locale: string; demoId: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => DEMO_IDS.map((demoId) => ({ locale, demoId })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, demoId } = await params;
  if (!isLocale(locale) || !isDemoId(demoId) || !DEMOS_VISIBLE) return {};
  const c = getDict(locale).demos[demoId];
  return pageMetadata({ locale, path: `/demos/${demoId}`, title: c.title, description: c.summary });
}

export default async function DemoPage({ params }: P) {
  const { locale, demoId } = await params;
  // Hidden while the demos are reworked (lib/features.ts).
  if (!isLocale(locale) || !isDemoId(demoId) || !DEMOS_VISIBLE) notFound();
  const d = getDict(locale);
  const c = d.demos[demoId];
  const entry = DEMOS.find((x) => x.id === demoId)!;
  const others = DEMO_IDS.filter((x) => x !== demoId).slice(0, 4);
  return (
    <>
      <PageHero
        locale={locale}
        crumbs={[{ label: d.nav.home, path: "" }, { label: d.nav.demos, path: "/demos" }, { label: c.title }]}
        eyebrow={d.services[entry.service].title} title={c.title} lead={c.summary}
      />
      <section className="section" style={{ paddingTop: 40 }}>
        <div className="container" style={{ display: "grid", gap: 32 }}>
          {/* Server-rendered description doubles as the no-JS / load-failure fallback. */}
          <div className="facts">
            <div className="fact"><h2 style={{ fontSize: "0.95rem", marginBottom: 6 }}>{d.demo.tryIt}</h2><p>{c.start}</p></div>
            <div className="fact"><h2 style={{ fontSize: "0.95rem", marginBottom: 6 }}>{d.demo.expected}</h2><p>{c.outcome}</p></div>
            <div className="fact warn"><h2 style={{ fontSize: "0.95rem", marginBottom: 6 }}>{d.demo.exceptionLabel}</h2><p>{c.exception}</p></div>
          </div>
          <noscript>
            <div className="notice">{d.demo.noScript} <a href={href(locale, `/contact?service=${entry.service}&demo=${demoId}`)}>{d.cta.discuss}</a></div>
          </noscript>
          <DemoView id={demoId} locale={locale} t={d.demo} cta={d.cta.discussWorkflow} service={entry.service} />
          <p>
            <Link href={href(locale, `/services/${entry.service}`)} className="link-arrow">{d.services[entry.service].title}</Link>
          </p>
        </div>
      </section>
      <section className="section section-white">
        <div className="container">
          <h2 style={{ marginBottom: 24 }}>{d.cta.allDemos}</h2>
          <div className="grid grid-4">{others.map((id) => <DemoCard key={id} id={id} locale={locale} d={d} />)}</div>
        </div>
      </section>
    </>
  );
}
