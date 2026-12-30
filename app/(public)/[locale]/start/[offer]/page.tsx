import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LOCALES, href, isLocale } from "@/lib/i18n";
import { getDict } from "@/content";
import { whatsappHref } from "@/content/contact";
import { getStart } from "@/content/start";
import { START_OFFERS, START_SERVICE, isStartOffer, type StartOffer } from "@/content/start/types";
import { pageMetadata } from "@/lib/seo";
import { Faq, HeroFx, ReplyNote, SectionHead, Timeline } from "@/ui/blocks";
import ContactLink from "@/ui/ContactLink";
import StartCta from "@/ui/StartCta";
import {
  IconApp, IconArrow, IconBag, IconCart, IconChat, IconCheck, IconFlow, IconGlobe, IconKey, IconMonitor, IconRocket,
  IconSpark, IconStore, IconTrend, IconUsers,
} from "@/ui/icons";

/**
 * Ad landing pages for people starting a business: /{locale}/start/apps | websites | online-shops.
 * noindex and outside the sitemap and menus; meant for paid ads (Hebrew and Arabic, Israel).
 * One goal: the enquiry form with the service pre-selected and src=start-{offer} (see ui/StartCta.tsx).
 * No prices, no invented clients or numbers. The "Why Nexolary" cards are the owner's own About text.
 */
type P = { params: Promise<{ locale: string; offer: string }> };

const FOR_YOU_ICONS: Record<StartOffer, [typeof IconSpark, typeof IconSpark, typeof IconSpark]> = {
  apps: [IconSpark, IconRocket, IconUsers],
  websites: [IconRocket, IconGlobe, IconMonitor],
  "online-shops": [IconBag, IconChat, IconStore],
};
const HERO_ICON: Record<StartOffer, typeof IconSpark> = { apps: IconApp, websites: IconMonitor, "online-shops": IconCart };
const VALUE_ICONS = [IconFlow, IconGlobe, IconKey, IconTrend];

export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.flatMap((locale) => START_OFFERS.map((offer) => ({ locale, offer })));
}

export async function generateMetadata({ params }: P): Promise<Metadata> {
  const { locale, offer } = await params;
  if (!isLocale(locale) || !isStartOffer(offer)) return {};
  const o = getStart(locale).offers[offer];
  return pageMetadata({ locale, path: `/start/${offer}`, title: o.title, description: o.lead, noindex: true });
}

export default async function StartPage({ params }: P) {
  const { locale, offer } = await params;
  if (!isLocale(locale) || !isStartOffer(offer)) notFound();
  const d = getDict(locale);
  const { ui, offers } = getStart(locale);
  const o = offers[offer];
  const src = `start-${offer}`;
  const contact = href(locale, `/contact?service=${START_SERVICE[offer]}&src=${src}`);
  const HeroIcon = HERO_ICON[offer];
  const cta = (
    <StartCta href={contact} src={src} className="btn btn-mint">
      {ui.cta} <IconArrow className="arrow" size={18} />
    </StartCta>
  );
  const whatsapp = (
    <ContactLink channel="whatsapp" href={whatsappHref(d.look.waMessage)} locale={locale} external variant="start" className="btn btn-ghost-dark">
      {ui.whatsapp}
    </ContactLink>
  );

  return (
    <div className="start" data-offer={offer}>
      <section className="hero start-hero">
        <HeroFx />
        <div className="container hero-grid">
          <div>
            <p className="eyebrow">{o.eyebrow}</p>
            <h1><span className="grad">{o.h1}</span></h1>
            <p className="sub">{o.lead}</p>
            <div className="hero-actions">{cta}{whatsapp}</div>
            <ReplyNote text={d.look.replyPromise} />
          </div>
          <div className="card start-included">
            <span className="icon-tile"><HeroIcon size={22} /></span>
            <h2>{ui.includedTitle}</h2>
            <ul className="checks">{o.included.map((x) => <li key={x}><IconCheck size={18} /><span>{x}</span></li>)}</ul>
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="start-for-you">
        <div className="container">
          <SectionHead id="start-for-you" title={ui.forYouTitle} />
          <ul className="grid grid-3 start-cards">
            {o.forYou.map((c, i) => {
              const Icon = FOR_YOU_ICONS[offer][i];
              return <li className="card" key={c.t}><span className="icon-tile"><Icon size={22} /></span><h3>{c.t}</h3><p>{c.d}</p></li>;
            })}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="start-steps">
        <div className="container">
          <SectionHead id="start-steps" title={ui.stepsTitle} sub={ui.stepsSub} />
          <Timeline steps={ui.steps} />
        </div>
      </section>

      <section className="section" aria-labelledby="start-why">
        <div className="container">
          <SectionHead id="start-why" title={ui.whyTitle} />
          <ul className="grid grid-4 about-values">
            {d.about.values.map((v, i) => {
              const Icon = VALUE_ICONS[i % VALUE_ICONS.length];
              return <li className="card" key={v.t}><span className="icon-tile"><Icon size={22} /></span><h3>{v.t}</h3><p>{v.d}</p></li>;
            })}
          </ul>
        </div>
      </section>

      <section className="section" aria-labelledby="start-faq">
        <div className="container start-faq">
          <div className="card start-needs">
            <h2>{ui.needsTitle}</h2>
            <ul className="checks">{o.needs.map((x) => <li key={x}><IconCheck size={18} /><span>{x}</span></li>)}</ul>
          </div>
          <div>
            <h2 id="start-faq" style={{ marginBottom: 16 }}>{ui.faqTitle}</h2>
            <Faq items={o.faqs} />
          </div>
        </div>
        <div className="container" style={{ marginTop: 64 }}>
          {/* Same look as CtaBand, with the landing page's own buttons (the main one keeps the ad's src). */}
          <div className="cta-band">
            <div>
              <h2>{ui.ctaTitle}</h2>
              <p>{ui.ctaText}</p>
            </div>
            <div className="actions">{cta}{whatsapp}</div>
            <ReplyNote text={d.look.replyPromise} />
          </div>
        </div>
      </section>
    </div>
  );
}
