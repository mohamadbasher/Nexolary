import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { GROUP_ORDER, INDUSTRIES, serviceById } from "@/content/catalog";
import { CONTACT, whatsappHref } from "@/content/contact";
import { pageMetadata } from "@/lib/seo";
import HeroText from "@/features/home/HeroText";
import HeroMockup from "@/features/home/HeroMockup";
import { CtaBand, Faq, HeroFx, ReplyNote, SectionHead, Timeline } from "@/ui/blocks";
import ContactLink from "@/ui/ContactLink";
import { GROUP_ICONS, INDUSTRY_ICONS, IconArrow, IconChat, IconCheck, IconMail, IconPhone, IconShield, OWN_ICONS, TERM_ICONS } from "@/ui/icons";

type P = { params: Promise<{ locale: string }> };

/** Tools used in our own projects. Names only, no logos (trademarks). */
const TECH = ["Next.js", "React", "React Native", "Expo", "TypeScript", "Node.js", "NestJS", "PostgreSQL", "Prisma", "Supabase", "Vercel", "Playwright"];

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const d = getDict(locale);
  return { ...pageMetadata({ locale, path: "", title: d.meta.siteTitle, description: d.meta.siteDescription }), title: { absolute: d.meta.siteTitle } };
}

/** A small storefront drawn in CSS for the large services card (decorative). */
function SitePreview() {
  return (
    <div className="sp" aria-hidden="true">
      <div className="sp-bar"><i /><i /><i /><span className="sp-url" /></div>
      <div className="sp-body">
        <div className="sp-nav"><span className="sp-logo" /><span className="l" /><span className="l" /><span className="l" /><span className="sp-cart num">2</span></div>
        <div className="sp-hero"><span className="h" /><span className="h s" /><span className="sp-btn" /></div>
        <div className="sp-products">
          {[0, 1, 2].map((i) => <div className={`p p${i}`} key={i}><span className="img" /><span className="l" /><span className="l s" /></div>)}
        </div>
      </div>
    </div>
  );
}

export default async function Home({ params }: P) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const d = getDict(locale);
  const L = d.look;

  return (
    <>
      {/* #top — hero with a sample product screen */}
      <section className="hero hero-center" id="top">
        <HeroFx variant="home" />
        <div className="container">
          <p className="eyebrow">{L.badge}</p>
          <HeroText locale={locale} hero={L.hero} sub={d.home.sub} gulfHero={L.gulfHero} gulfSub={d.home.gulfSub} />
          <div className="hero-actions">
            <Link href={href(locale, "/contact")} className="btn btn-mint btn-hero">{L.heroCta} <IconArrow className="arrow" size={19} /></Link>
          </div>
          <ReplyNote text={L.replyPromise} className="hero-reply" />
          <HeroMockup m={L.mock} />
          <ul className="stats">
            {L.stats.map((s) => (
              <li key={s.t}><span className="n grad">{s.n}</span><span className="t">{s.t}</span></li>
            ))}
          </ul>
        </div>
      </section>

      {/* #services — bento: one large card with a screen, five smaller ones */}
      <section className="section fx-sec svc-section" id="services" data-measure="services" aria-labelledby="svc-h">
        <div className="section-fx" aria-hidden="true">
          <span className="sfx-grid" />
          <span className="ambient s1" />
          <span className="ambient s2" />
        </div>
        <div className="container">
          <SectionHead id="svc-h" center eyebrow={d.nav.services} title={L.servicesTitle} sub={L.servicesSub} />
          <div className="bento">
            {GROUP_ORDER.map((ids, gi) => {
              const Icon = GROUP_ICONS[gi];
              return (
                <article className={`gcard bento-card b${gi} reveal`} key={gi}>
                  <div className="bc-head">
                    <span className="icon-tile"><Icon size={gi === 0 ? 24 : 21} /></span>
                    <span className="gi num" aria-hidden="true">0{gi + 1}</span>
                  </div>
                  <h3>{d.groups[gi]}</h3>
                  <p>{L.groupDesc[gi]}</p>
                  <ul className="svc-chips">
                    {ids.map((id) => {
                      const s = serviceById(id)!;
                      return <li key={id}><Link href={href(locale, `/services/${s.slug}`)}><span>{d.services[s.slug].title}</span></Link></li>;
                    })}
                  </ul>
                  {gi === 0 && <SitePreview />}
                </article>
              );
            })}
          </div>
          <p className="more-row"><Link href={href(locale, "/services")} className="link-arrow">{d.cta.allServices} <IconArrow size={18} /></Link></p>
        </div>
      </section>

      {/* Industries — seven compact tiles, each opens its industry page */}
      <section className="section section-white fx-sec fx-ind" id="industries" data-measure="industries" aria-labelledby="aud-h">
        <div className="section-fx" aria-hidden="true">
          <span className="fx-dots" />
        </div>
        <div className="container">
          <div className="split-head">
            <SectionHead id="aud-h" eyebrow={d.nav.industries} title={L.industriesTitle} sub={L.industriesSub} />
          </div>
          <ul className="ind-tiles">
            {INDUSTRIES.map((i) => {
              const c = d.industries[i.slug];
              const Icon = INDUSTRY_ICONS[i.slug];
              return (
                <li key={i.slug} className="reveal">
                  <Link href={href(locale, `/industries/${i.slug}`)} className="ind-tile">
                    <span className="it-icon"><Icon size={22} /></span>
                    <span className="it-text"><strong>{c.title}</strong><span>{c.intro.split(/(?<=[.!؟?])\s/)[0]}</span></span>
                    <IconArrow className="it-arrow" size={18} />
                  </Link>
                </li>
              );
            })}
            <li className="reveal">
              <Link href={href(locale, "/industries")} className="ind-tile all">
                <span>{d.cta.allIndustries}</span>
                <IconArrow className="it-arrow" size={18} />
              </Link>
            </li>
          </ul>
        </div>
      </section>

      {/* #process — one line, five steps */}
      <section className="section fx-sec fx-proc" id="process" data-measure="process" aria-labelledby="proc-h">
        <div className="section-fx" aria-hidden="true">
          <span className="fx-grid-up" />
          <span className="ambient p1" />
        </div>
        <div className="container">
          <SectionHead id="proc-h" center eyebrow={d.nav.process} title={L.processTitle} sub={d.home.processSub} />
          <Timeline steps={d.process.steps} />
          <p className="more-row"><Link href={href(locale, "/process")} className="link-arrow">{d.cta.learnMore} <IconArrow size={18} /></Link></p>
        </div>
      </section>

      {/* #about — why us: the terms on one side, a short checklist of what stays with you on the other
          (the descriptions are on the process page; here they would repeat the terms) */}
      <section className="section section-white fx-sec fx-why" id="about" data-measure="about" aria-labelledby="why-h">
        <div className="section-fx" aria-hidden="true">
          <span className="fx-lines" />
          <span className="ambient w1" />
        </div>
        <div className="container why-split">
          <div className="why-text">
            <SectionHead id="why-h" eyebrow={L.whyEyebrow} title={L.whyTitle} sub={d.home.termsSub} />
            <ul className="why-list">
              {d.home.terms.map((t, i) => {
                const Icon = TERM_ICONS[i % TERM_ICONS.length];
                return (
                  <li key={t.t} className="reveal">
                    <span className="wl-icon"><Icon size={20} /></span>
                    <span><strong>{t.t}</strong><span>{t.d}</span></span>
                  </li>
                );
              })}
            </ul>
            <Link href={href(locale, "/about")} className="btn btn-ghost-dark">{d.nav.about} <IconArrow className="arrow" size={18} /></Link>
          </div>
          <div className="own-card gcard reveal">
            <div className="own-head">
              <span className="own-seal"><IconShield size={26} /></span>
              <div>
                <h3>{d.process.ownershipTitle}</h3>
                <span className="own-pill"><IconCheck size={14} /> {L.yours}</span>
              </div>
            </div>
            <ul className="own-list">
              {d.process.ownership.map((o, i) => {
                const Icon = OWN_ICONS[i % OWN_ICONS.length];
                return (
                  <li key={o.t}>
                    <span className="ol-icon"><Icon size={19} /></span>
                    <span className="ol-text"><strong>{o.t}</strong></span>
                    <span className="ol-check" aria-hidden="true"><IconCheck size={15} /></span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {/* #tech — a thin strip */}
      <section className="tech-strip" id="tech" data-measure="tech" aria-labelledby="tech-h">
        <div className="container ts-row">
          <h2 id="tech-h" className="ts-label">{L.techTitle[0]} {L.techTitle[1]}</h2>
          <div className="marquee ts-marquee">
            <ul className="marquee-track">
              {[...TECH, ...TECH].map((t, i) => <li key={i} className="ts-item" aria-hidden={i >= TECH.length ? "true" : undefined}>{t}</li>)}
            </ul>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section fx-sec fx-faq" id="faq" data-measure="faq" aria-labelledby="faq-h">
        <div className="section-fx" aria-hidden="true">
          <span className="ambient f1" />
          <span className="fx-grid-side" />
        </div>
        <div className="container faq-wrap">
          <div className="section-head" style={{ marginBottom: 0 }}>
            <h2 id="faq-h">{L.faqTitle[0]} {L.faqTitle[1]}</h2>
            <p>{L.faqSub}</p>
            <p><Link href={href(locale, "/contact")} className="link-arrow">{d.cta.discuss} <IconArrow size={18} /></Link></p>
          </div>
          <Faq items={d.home.faqs} />
        </div>
      </section>

      {/* #contact */}
      <section className="section fx-sec fx-cta" id="contact" data-measure="contact">
        <div className="section-fx" aria-hidden="true">
          <span className="ambient c1" />
        </div>
        <div className="container">
          <CtaBand
            id="contact-h" title={d.home.contactTitle} text={d.home.contactSub} note={L.replyPromise}
            primary={{ label: d.cta.discuss, href: href(locale, "/contact") }}
            secondary={{ label: d.cta.allServices, href: href(locale, "/services") }}
          >
            <ul className="contact-pills">
              <li>
                <ContactLink locale={locale} channel="whatsapp" href={whatsappHref(L.waMessage)} external>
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
