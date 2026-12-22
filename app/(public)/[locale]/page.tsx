import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { GROUP_ORDER, INDUSTRIES, serviceById } from "@/content/catalog";
import { CONTACT, whatsappHref } from "@/content/contact";
import { pageMetadata } from "@/lib/seo";
import HeroText from "@/features/home/HeroText";
import Audience from "@/features/home/Audience";
import { CtaBand, Faq, SectionHead } from "@/ui/blocks";
import ContactLink from "@/ui/ContactLink";
import SpotlightRoot from "@/ui/Spotlight";
import { GROUP_ICONS, IconArrow, IconChat, IconCheck, IconMail, IconPhone, TERM_ICONS } from "@/ui/icons";

type P = { params: Promise<{ locale: string }> };

/** Tools used in our own projects. Names only, no logos (trademarks). */
const TECH = ["Next.js", "React", "React Native", "Expo", "TypeScript", "Node.js", "NestJS", "PostgreSQL", "Prisma", "Supabase", "Vercel", "Playwright"];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return { ...pageMetadata({ locale, path: "", title: d.meta.siteTitle, description: d.meta.siteDescription }), title: { absolute: d.meta.siteTitle } };
}

export default async function Home({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const L = d.look;
  const audience = INDUSTRIES.map((i) => {
    const c = d.industries[i.slug];
    return {
      slug: i.slug, title: c.title, desc: c.intro.split(/(?<=[.!؟?])\s/)[0], h1: c.h1, bottleneck: c.bottleneck, timeline: c.timeline,
      industryHref: href(locale, `/industries/${i.slug}`), contactHref: href(locale, "/contact"),
    };
  });

  return (
    <>
      <SpotlightRoot />
      {/* #top — centered hero */}
      <section className="hero hero-center" id="top">
        <div className="hero-fx" aria-hidden="true">
          <div className="hero-grid-wrap"><span className="hero-grid-plane fine" /><span className="hero-grid-plane coarse" /></div>
          <span className="ambient a1" />
          <span className="ambient a2" />
          <span className="ambient a3" />
        </div>
        <div className="container">
          <p className="eyebrow">{L.badge}</p>
          <HeroText locale={locale} hero={L.hero} sub={d.home.sub} gulfHero={L.gulfHero} gulfSub={d.home.gulfSub} />
          <div className="hero-actions">
            <Link href={href(locale, "/contact")} className="btn btn-mint btn-hero">{L.heroCta} <IconArrow className="arrow" size={19} /></Link>
          </div>
          <ul className="hero-points">
            {d.home.terms.slice(0, 3).map((t) => (
              <li key={t.t}><IconCheck size={18} /> {t.t}</li>
            ))}
          </ul>
          <ul className="stats">
            {L.stats.map((s) => (
              <li key={s.t}><span className="n grad">{s.n}</span><span className="t">{s.t}</span></li>
            ))}
          </ul>
        </div>
      </section>

      {/* #services — six groups, every service one click away */}
      <section className="section fx-sec svc-section" id="services" aria-labelledby="svc-h">
        <div className="section-fx" aria-hidden="true">
          <span className="sfx-grid" />
          <span className="ambient s1" />
          <span className="ambient s2" />
        </div>
        <div className="container">
          <SectionHead id="svc-h" center eyebrow={d.nav.services} title={L.servicesTitle} sub={L.servicesSub} />
          <div className="grid grid-3 svc-grid">
            {GROUP_ORDER.map((ids, gi) => {
              const Icon = GROUP_ICONS[gi];
              return (
                <article className="card lift gcard svc-card reveal" key={gi}>
                  <div className="svc-top">
                    <span className="icon-tile big"><Icon size={26} /></span>
                    <span className="gi" aria-hidden="true">0{gi + 1}</span>
                  </div>
                  <h3>{d.groups[gi]}</h3>
                  <p>{L.groupDesc[gi]}</p>
                  <ul className="svc-chips">
                    {ids.map((id) => {
                      const s = serviceById(id)!;
                      return <li key={id}><Link href={href(locale, `/services/${s.slug}`)}><span>{d.services[s.slug].title}</span></Link></li>;
                    })}
                  </ul>
                </article>
              );
            })}
          </div>
          <p style={{ marginTop: 32, textAlign: "center" }}><Link href={href(locale, "/services")} className="btn btn-ghost-dark">{d.cta.allServices} <IconArrow className="arrow" size={18} /></Link></p>
        </div>
      </section>

      {/* Industries */}
      <section className="section section-white fx-sec fx-ind" id="industries" aria-labelledby="aud-h">
        <div className="section-fx" aria-hidden="true">
          <span className="beam beam-start" />
          <span className="fx-dots" />
          <span className="aurora" />
        </div>
        <div className="container">
          <SectionHead id="aud-h" center eyebrow={d.nav.industries} title={L.industriesTitle} sub={L.industriesSub} />
          <Audience
            items={audience}
            labels={{ announce: d.home.audienceAnnounce, preview: d.home.audiencePreview, industry: d.cta.learnMore, contact: d.cta.discuss }}
          />
        </div>
      </section>

      {/* #process */}
      <section className="section fx-sec fx-proc" id="process" aria-labelledby="proc-h">
        <div className="section-fx" aria-hidden="true">
          <span className="fx-grid-up" />
          <span className="ambient p1" />
        </div>
        <div className="container">
          <SectionHead id="proc-h" center eyebrow={d.nav.process} title={L.processTitle} sub={d.home.processSub} />
          <ol className="steps">
            {d.process.steps.map((s) => (
              <li key={s.t} className="gcard reveal"><h3>{s.t}</h3><p>{s.d}</p></li>
            ))}
          </ol>
          <p style={{ marginTop: 32, textAlign: "center" }}><Link href={href(locale, "/process")} className="link-arrow">{d.cta.learnMore} <IconArrow size={18} /></Link></p>
        </div>
      </section>

      {/* #about — why work with us (terms) */}
      <section className="section section-white fx-sec fx-why" id="about" aria-labelledby="why-h">
        <div className="section-fx" aria-hidden="true">
          <span className="beam beam-end" />
          <span className="fx-lines" />
          <span className="ambient w1" />
        </div>
        <div className="container why-grid">
          <div className="why-intro">
            <p className="eyebrow">{L.whyEyebrow}</p>
            <h2 id="why-h">{L.whyTitle[0]} <span className="grad">{L.whyTitle[1]}</span></h2>
            <p>{d.home.termsSub}</p>
            <Link href={href(locale, "/about")} className="btn btn-ghost-dark">{d.nav.about} <IconArrow className="arrow" size={18} /></Link>
          </div>
          {d.home.terms.map((t, i) => {
            const Icon = TERM_ICONS[i % TERM_ICONS.length];
            return (
              <div className="card lift gcard why-card reveal" key={t.t}>
                <span className="icon-tile"><Icon size={22} /></span>
                <h3>{t.t}</h3>
                <p>{t.d}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* #tech — toolbox */}
      <section className="section fx-sec fx-tech" id="tech" aria-labelledby="tech-h">
        <div className="section-fx" aria-hidden="true">
          <span className="light-band" />
        </div>
        <div className="container">
          <SectionHead id="tech-h" center eyebrow={L.techEyebrow} title={L.techTitle} />
        </div>
        <div className="marquee">
          <ul className="marquee-track">
            {[...TECH, ...TECH].map((t, i) => <li key={i} className="tech-pill" aria-hidden={i >= TECH.length ? "true" : undefined}>{t}</li>)}
          </ul>
        </div>
      </section>

      {/* FAQ */}
      <section className="section section-white fx-sec fx-faq" aria-labelledby="faq-h">
        <div className="section-fx" aria-hidden="true">
          <span className="beam beam-start" />
          <span className="ambient f1" />
          <span className="fx-grid-side" />
        </div>
        <div className="container faq-wrap">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 id="faq-h">{L.faqTitle[0]} <span className="grad">{L.faqTitle[1]}</span></h2>
            <p>{L.faqSub}</p>
            <p><Link href={href(locale, "/contact")} className="link-arrow">{d.cta.discuss} <IconArrow size={18} /></Link></p>
          </div>
          <Faq items={d.home.faqs} />
        </div>
      </section>

      {/* #contact */}
      <section className="section fx-sec fx-cta" id="contact">
        <div className="section-fx" aria-hidden="true">
          <span className="ambient c1" />
        </div>
        <div className="container">
          <CtaBand
            id="contact-h" title={d.home.contactTitle} text={d.home.contactSub}
            primary={{ label: d.cta.discuss, href: href(locale, "/contact") }}
            secondary={{ label: d.cta.allServices, href: href(locale, "/services") }}
          >
            <ul className="contact-pills">
              <li>
                <ContactLink locale={locale} channel="whatsapp" href={whatsappHref(d.contactPage.whatsappLabel)} external>
                  <IconChat size={18} /> {d.contactPage.whatsappLabel}
                </ContactLink>
              </li>
              <li>
                <ContactLink locale={locale} channel="phone" href={`tel:${CONTACT.phone.tel}`}>
                  <IconPhone size={18} /> <bdi className="ltr num">{CONTACT.phone.display}</bdi>
                </ContactLink>
              </li>
              <li>
                <ContactLink locale={locale} channel="email" href={`mailto:${CONTACT.email.value}`}>
                  <IconMail size={18} /> <bdi className="ltr">{CONTACT.email.value}</bdi>
                </ContactLink>
              </li>
            </ul>
          </CtaBand>
        </div>
      </section>
    </>
  );
}
