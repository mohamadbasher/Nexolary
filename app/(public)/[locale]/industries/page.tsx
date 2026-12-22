import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { INDUSTRIES } from "@/content/catalog";
import { pageMetadata } from "@/lib/seo";
import { PageHero } from "@/ui/blocks";
import { IconArrow } from "@/ui/icons";

type P = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/industries", title: d.industriesPage.title, description: d.industriesPage.intro });
}

export default async function IndustriesIndex({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.industriesPage.title }]} title={d.industriesPage.title} lead={d.industriesPage.intro} />
      <section className="section">
        <div className="container grid grid-2">
          {INDUSTRIES.map((i, n) => {
            const c = d.industries[i.slug];
            return (
              <Link key={i.slug} href={href(locale, `/industries/${i.slug}`)} className="card card-link" style={{ display: "grid", gap: 10 }}>
                <span className="num" style={{ color: "var(--pine)", fontWeight: 800 }}>{String(n + 1).padStart(2, "0")}</span>
                <h2 style={{ fontSize: "1.35rem" }}>{c.title}</h2>
                <p style={{ fontWeight: 600, color: "var(--ink)" }}>{c.h1}</p>
                <p>{c.intro}</p>
                <span className="link-arrow">{d.cta.learnMore} <IconArrow size={18} /></span>
              </Link>
            );
          })}
        </div>
      </section>
    </>
  );
}
