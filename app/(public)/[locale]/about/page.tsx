import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { DEMOS_VISIBLE } from "@/lib/features";
import { getDict } from "@/content";
import { pageMetadata } from "@/lib/seo";
import { CtaBand, PageHero } from "@/ui/blocks";
import { IconArrow, IconCheck, IconClose, IconFlow, IconGlobe, IconKey, IconTrend } from "@/ui/icons";
import { FOUNDER } from "@/content/team";

type P = { params: Promise<{ locale: string }> };

/** One icon per principle card, in the order of about.values. */
const VALUE_ICONS = [IconFlow, IconGlobe, IconKey, IconTrend];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return pageMetadata({ locale, path: "/about", title: d.about.title, description: d.about.intro });
}

export default async function About({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const a = d.about;
  return (
    <>
      <PageHero locale={locale} crumbs={[{ label: d.nav.home, path: "" }, { label: d.nav.about }]} title={a.title} lead={a.intro} gradTitle />
      <section className="section">
        <div className="container" style={{ display: "grid", gap: 56 }}>
          <div className="prose about-story">
            {a.story.map((p, i) => <p key={i} className="lead" style={i === 0 ? { color: "var(--ink)" } : undefined}>{p}</p>)}
          </div>
          <div>
            <h2 className="sr-only">{a.valuesTitle}</h2>
            <ul className="grid grid-4 about-values">
              {a.values.map((v, i) => {
                const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
                return <li className="card" key={v.t}><span className="icon-tile"><Icon size={22} /></span><h3>{v.t}</h3><p>{v.d}</p></li>;
              })}
            </ul>
          </div>
          {FOUNDER && (
            <div>
              <h2 style={{ marginBottom: 24 }}>{a.founderTitle}</h2>
              <div className="card founder">
                <Image src={FOUNDER.photo} alt={FOUNDER.name[locale]} width={180} height={180} />
                <div>
                  <h3 style={{ fontSize: "1.6rem" }}>{FOUNDER.name[locale]}</h3>
                  <p className="role">{FOUNDER.role[locale]}</p>
                  <p className="bio">{FOUNDER.bio[locale]}</p>
                </div>
              </div>
            </div>
          )}
          <div className="grid grid-2">
            <div className="card">
              <h2 style={{ fontSize: "1.3rem", marginBottom: 16 }}>{a.doTitle}</h2>
              <ul className="checks">{a.doList.map((x) => <li key={x}><IconCheck size={18} /><span>{x}</span></li>)}</ul>
            </div>
            <div className="card">
              <h2 style={{ fontSize: "1.3rem", marginBottom: 16 }}>{a.dontTitle}</h2>
              <ul className="checks">{a.dontList.map((x) => <li key={x}><IconClose size={18} style={{ color: "var(--danger)" }} /><span>{x}</span></li>)}</ul>
            </div>
          </div>
          <div>
            <h2 style={{ marginBottom: 24 }}>{a.rolesTitle}</h2>
            <ol className="role-grid">{a.roles.map((r, i) => <li key={r.t} className="card"><span className="rn num" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span><h3>{r.t}</h3><p>{r.d}</p></li>)}</ol>
          </div>
          <p><Link href={href(locale, "/process")} className="link-arrow">{d.nav.process} <IconArrow size={18} /></Link></p>
          <CtaBand title={d.home.contactTitle} text={d.home.contactSub} note={d.look.replyPromise} primary={{ label: d.cta.discuss, href: href(locale, "/contact") }} secondary={DEMOS_VISIBLE ? { label: d.cta.tryDemo, href: href(locale, "/demos") } : undefined} />
        </div>
      </section>
    </>
  );
}
