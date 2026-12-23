import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { DEMO_IDS } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/ui/blocks";
import DemoCard from "@/features/demos/DemoCard";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale) || !DEMOS_VISIBLE) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/demos", title: d.demosPage.title, description: d.demosPage.intro });
}

export default async function DemosIndex({ params }: P) {
  const { locale } = await params;
  // Hidden while the demos are reworked (lib/features.ts).
  if (!isLocale(locale) || !DEMOS_VISIBLE) notFound();
  const d = getDict(locale);
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.demosPage.title }]} title={d.demosPage.title} lead={d.demosPage.intro}
        badge={<p className="chip chip-ok" style={{ marginBottom: 16 }}>{d.demosPage.noSignup}</p>} />
      <section className="section">
        <div className="container grid grid-4">
          {DEMO_IDS.map((id) => <DemoCard key={id} id={id} locale={locale} d={d} />)}
        </div>
      </section>
    </>
  );
}
