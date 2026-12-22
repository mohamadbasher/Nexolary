import type { DemoId, IndustrySlug, ServiceSlug } from "./catalog";
import type { Market } from "./markets";

export type QA = { q: string; a: string };

export type ServiceCopy = {
  title: string;
  h1: string;
  intro: string;
  customer: string;
  failure: string;
  before: string;
  after: string;
  deliverables: string[];
  exception: string;
  exclusions: string;
  prerequisites: string;
  acceptance: string;
  metric: string;
  demoNote: string;
  question: string;
  faqs: [QA, QA, QA];
};

export type IndustryCopy = {
  title: string;
  h1: string;
  intro: string;
  buyerDay: string;
  operatorDay: string;
  bottleneck: string;
  timeline: [string, string, string, string];
  simplest: string;
  caveat: string;
  faqs: [QA, QA];
};

export type DemoCopy = { title: string; summary: string; start: string; outcome: string; exception: string };

export type Dict = {
  meta: { siteTitle: string; siteDescription: string; skip: string };
  nav: {
    services: string; industries: string; demos: string; about: string; process: string; contact: string;
    menu: string; close: string; region: string; language: string; market: string; home: string; homeLink: string;
  };
  cta: {
    tryDemo: string; discuss: string; proposal: string; talkToPerson: string; allServices: string;
    allIndustries: string; allDemos: string; learnMore: string; openDemo: string; discussWorkflow: string;
  };
  markets: Record<Market, string>;
  groups: [string, string, string, string, string, string];
  home: {
    eyebrow: string; hero: string; sub: string;
    gulfHero: string; gulfSub: string;
    audienceTitle: string; audienceMore: string; audienceLess: string; audienceAnnounce: string;
    audiencePreview: string;
    servicesTitle: string; servicesSub: string;
    demosTitle: string; demosSub: string;
    processTitle: string; processSub: string;
    termsTitle: string; termsSub: string; terms: { t: string; d: string }[];
    faqTitle: string; faqs: QA[];
    contactTitle: string; contactSub: string;
  };
  /** Copy for the v2 home layout (gradient titles are [plain, accent]). */
  look: {
    badge: string; live: string; hero: [string, string]; gulfHero: [string, string]; heroCta: string;
    stats: { n: string; t: string }[];
    groupDesc: [string, string, string, string, string, string];
    servicesTitle: [string, string]; servicesSub: string;
    demosTitle: [string, string];
    industriesTitle: [string, string]; industriesSub: string;
    processTitle: [string, string];
    whyEyebrow: string; whyTitle: [string, string];
    techEyebrow: string; techTitle: [string, string];
    faqTitle: [string, string]; faqSub: string;
    replyPromise: string; waFloat: string; waMessage: string; yours: string;
    /** Text inside the hero's sample screen (laptop + phone illustration). */
    mock: {
      label: string; sample: string; app: string; kpis: [string, string, string]; chart: string;
      rows: [string, string, string]; status: [string, string, string];
      table: string; items: [string, string]; send: string; toast: string;
    };
  };
  hero: {
    po: string; title: string; item: string; available: string; requested: string;
    lines: [string, string, string]; of: string; review: string; changed: string;
    acceptChange: string; keepAsk: string; accepted: string; submitted: string; pending: string;
    reviewTitle: string; again: string; notice: string; stepper: string; minus: string; plus: string;
    changeAnnounce: string;
  };
  process: { title: string; intro: string; steps: { t: string; d: string }[]; ownershipTitle: string; ownership: { t: string; d: string }[] };
  about: {
    title: string; intro: string; p1: string; p2: string; doTitle: string; doList: string[];
    dontTitle: string; dontList: string[]; rolesTitle: string; roles: { t: string; d: string }[];
  };
  servicesPage: { title: string; intro: string };
  service: {
    customer: string; failure: string; before: string; after: string; deliverables: string;
    exception: string; exclusions: string; prerequisites: string; acceptance: string; metric: string;
    demo: string; demoShows: string; question: string; faq: string; related: string; industries: string;
    ownership: string; ownershipText: string; ctaTitle: string; ctaText: string; group: string;
  };
  industriesPage: { title: string; intro: string };
  industry: {
    buyer: string; operator: string; bottleneck: string; timeline: string; simplest: string;
    caveat: string; demo: string; services: string; faq: string; ctaTitle: string;
  };
  demosPage: { title: string; intro: string; noSignup: string };
  demo: {
    notice: string; reset: string; back: string; steps: string; status: string; done: string;
    doneText: string; operator: string; visitor: string; id: string; noScript: string; loadFailed: string;
    whatItShows: string; tryIt: string; expected: string; exceptionLabel: string;
  };
  demos: Record<DemoId, DemoCopy>;
  services: Record<ServiceSlug, ServiceCopy>;
  industries: Record<IndustrySlug, IndustryCopy>;
  form: {
    title: string; intro: string; name: string; company: string; market: string; marketClosed: string;
    service: string; help: string; channel: string; channels: { phone: string; whatsapp: string; email: string };
    email: string; phone: string; callingCode: string; language: string; tools: string; toolsHint: string;
    notes: string; notesHint: string; time: string; times: { any: string; morning: string; afternoon: string; evening: string };
    timezone: string; optional: string; required: string; warning: string; privacy: string; privacyLink: string;
    ack: string; marketing: string; marketingHint: string; send: string; sending: string; contextFrom: string;
    contextDemo: string; contextIndustry: string; clear: string;
    errors: {
      summary: string; name: string; market: string; channel: string; email: string; phone: string;
      ack: string; tooLong: string; generic: string; throttled: string; conflict: string; unavailable: string;
      closed: string; network: string;
    };
    savedTitle: string; saved: string; reference: string; savedNext: string; savedEmailNote: string;
    newEnquiry: string; retry: string; failed: string; step1: string; step2: string; next: string; prev: string;
  };
  contactPage: { title: string; intro: string; direct: string; whatsappLabel: string; emailLabel: string; phoneLabel: string; hours: string; hoursText: string };
  footer: {
    tagline: string; company: string; legal: string; privacy: string; terms: string; accessibility: string;
    settings: string; rights: string; contact: string;
  };
  consent: { title: string; text: string; analytics: string; analyticsHint: string; save: string; saved: string };
  legal: {
    draft: string;
    privacy: { title: string; sections: { h: string; p: string }[] };
    terms: { title: string; sections: { h: string; p: string }[] };
    accessibility: { title: string; sections: { h: string; p: string }[] };
  };
  notFound: { title: string; text: string; home: string };
  error: { title: string; text: string; retry: string };
  campaign: { badge: string; objections: string };
};
