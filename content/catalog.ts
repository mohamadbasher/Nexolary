/**
 * Stable, untranslated identities. Slugs and ids never change per locale;
 * a changed slug needs an explicit redirect in next.config.ts.
 * Curated from the private editorial kit (05-Nexolary-Content.json), which is
 * NOT shipped with the app.
 */

export const SERVICE_IDS = [
  "S01", "S02", "S03", "S04", "S05", "S06", "S07", "S08", "S09",
  "S10", "S11", "S12", "S13", "S14", "S15", "S16", "S17",
] as const;
export type ServiceId = (typeof SERVICE_IDS)[number];

export const DEMO_IDS = ["restaurant", "shop", "erp", "crm", "booking", "field", "b2b", "assistant"] as const;
export type DemoId = (typeof DEMO_IDS)[number];

export const INDUSTRY_SLUGS = [
  "contractors", "distributors", "restaurants", "retail", "appointments", "growing-teams", "founders",
] as const;
export type IndustrySlug = (typeof INDUSTRY_SLUGS)[number];

export type ServiceSlug =
  | "websites" | "commerce" | "erp" | "crm" | "automation" | "mobile" | "restaurants" | "bookings"
  | "field-service" | "wholesale" | "integrations" | "analytics" | "loyalty" | "portals"
  | "maintenance" | "local-search" | "saas";

export type ServiceEntry = { id: ServiceId; slug: ServiceSlug; group: number; demo: DemoId };

export const SERVICES: readonly ServiceEntry[] = [
  { id: "S01", slug: "websites", group: 0, demo: "crm" },
  { id: "S02", slug: "commerce", group: 0, demo: "shop" },
  { id: "S03", slug: "erp", group: 2, demo: "erp" },
  { id: "S04", slug: "crm", group: 2, demo: "crm" },
  { id: "S05", slug: "automation", group: 3, demo: "assistant" },
  { id: "S06", slug: "mobile", group: 1, demo: "field" },
  { id: "S07", slug: "restaurants", group: 4, demo: "restaurant" },
  { id: "S08", slug: "bookings", group: 4, demo: "booking" },
  { id: "S09", slug: "field-service", group: 4, demo: "field" },
  { id: "S10", slug: "wholesale", group: 4, demo: "b2b" },
  { id: "S11", slug: "integrations", group: 5, demo: "erp" },
  { id: "S12", slug: "analytics", group: 2, demo: "erp" },
  { id: "S13", slug: "loyalty", group: 4, demo: "restaurant" },
  { id: "S14", slug: "portals", group: 2, demo: "field" },
  { id: "S15", slug: "maintenance", group: 5, demo: "crm" },
  { id: "S16", slug: "local-search", group: 0, demo: "crm" },
  { id: "S17", slug: "saas", group: 1, demo: "booking" },
];

/** Display order inside each group follows the brief (catalog group order). */
export const GROUP_ORDER: readonly (readonly ServiceId[])[] = [
  ["S01", "S02", "S16"],
  ["S06", "S17"],
  ["S03", "S04", "S12", "S14"],
  ["S05"],
  ["S07", "S08", "S09", "S10", "S13"],
  ["S11", "S15"],
];

export type DemoEntry = { id: DemoId; service: ServiceSlug };
export const DEMOS: readonly DemoEntry[] = [
  { id: "b2b", service: "wholesale" },
  { id: "field", service: "field-service" },
  { id: "restaurant", service: "restaurants" },
  { id: "shop", service: "commerce" },
  { id: "erp", service: "erp" },
  { id: "crm", service: "crm" },
  { id: "booking", service: "bookings" },
  { id: "assistant", service: "automation" },
];

export type IndustryEntry = { slug: IndustrySlug; demo: DemoId; services: ServiceSlug[] };
/** Order matters: the home page shows the first three, then expands to seven. */
export const INDUSTRIES: readonly IndustryEntry[] = [
  { slug: "distributors", demo: "b2b", services: ["wholesale", "integrations", "erp", "commerce"] },
  { slug: "contractors", demo: "field", services: ["field-service", "mobile", "portals", "analytics"] },
  { slug: "restaurants", demo: "restaurant", services: ["restaurants", "loyalty", "integrations"] },
  { slug: "retail", demo: "shop", services: ["commerce", "websites", "loyalty", "local-search"] },
  { slug: "appointments", demo: "booking", services: ["bookings", "crm", "automation"] },
  { slug: "growing-teams", demo: "crm", services: ["erp", "crm", "analytics", "automation", "maintenance"] },
  { slug: "founders", demo: "booking", services: ["saas", "mobile", "websites"] },
];

export function serviceBySlug(slug: string): ServiceEntry | undefined {
  return SERVICES.find((s) => s.slug === slug);
}
export function serviceById(id: string): ServiceEntry | undefined {
  return SERVICES.find((s) => s.id === id);
}
export function industryBySlug(slug: string): IndustryEntry | undefined {
  return INDUSTRIES.find((i) => i.slug === slug);
}
export function isDemoId(v: unknown): v is DemoId {
  return typeof v === "string" && (DEMO_IDS as readonly string[]).includes(v);
}
export function isServiceSlug(v: unknown): v is ServiceSlug {
  return typeof v === "string" && SERVICES.some((s) => s.slug === v);
}
export function isIndustrySlug(v: unknown): v is IndustrySlug {
  return typeof v === "string" && (INDUSTRY_SLUGS as readonly string[]).includes(v);
}

/** Services related to one service: those sharing an industry first (closest fit), then the same group. */
export function relatedServices(slug: ServiceSlug, max = 4): ServiceSlug[] {
  const self = serviceBySlug(slug)!;
  const out = new Set<ServiceSlug>();
  for (const ind of INDUSTRIES)
    if (ind.services.includes(slug)) for (const s of ind.services) if (s !== slug) out.add(s);
  for (const s of SERVICES) if (s.group === self.group && s.slug !== slug) out.add(s.slug);
  return [...out].slice(0, max);
}

export function industriesForService(slug: ServiceSlug): IndustrySlug[] {
  return INDUSTRIES.filter((i) => i.services.includes(slug)).map((i) => i.slug);
}
