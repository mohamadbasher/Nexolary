import type { ServiceSlug } from "../catalog";
import type { QA } from "../types";

/**
 * Ad landing pages for people starting a business (owner's target, 2026-12-23): apps, websites, online shops.
 * Route: /{locale}/start/{offer}. noindex, outside the sitemap and the menus; built for paid ads in Israel
 * (Hebrew and Arabic), with an English copy for the owner's review.
 */
export const START_OFFERS = ["apps", "websites", "online-shops"] as const;
export type StartOffer = (typeof START_OFFERS)[number];

/** The service each landing page pre-selects in the enquiry form. */
export const START_SERVICE: Record<StartOffer, ServiceSlug> = { apps: "mobile", websites: "websites", "online-shops": "commerce" };

export function isStartOffer(s: string): s is StartOffer {
  return (START_OFFERS as readonly string[]).includes(s);
}

type Card = { t: string; d: string };

export type StartOfferCopy = {
  /** Browser title and search snippet title. */
  title: string;
  eyebrow: string;
  h1: string;
  lead: string;
  /** "What you get" list in the hero card. */
  included: string[];
  /** "Is this for you?" — three situations. */
  forYou: [Card, Card, Card];
  /** "What we'll need from you". */
  needs: string[];
  faqs: QA[];
};

export type StartCopy = {
  ui: {
    cta: string;
    whatsapp: string;
    includedTitle: string;
    forYouTitle: string;
    stepsTitle: string;
    stepsSub: string;
    steps: [Card, Card, Card, Card];
    whyTitle: string;
    needsTitle: string;
    faqTitle: string;
    ctaTitle: string;
    ctaText: string;
  };
  offers: Record<StartOffer, StartOfferCopy>;
};
