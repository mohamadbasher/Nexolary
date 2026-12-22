import type { Locale } from "@/lib/i18n";
import type { Market } from "./markets";
import type { DemoId, IndustrySlug, ServiceSlug } from "./catalog";

/**
 * Campaign landing previews. Always noindex and outside the sitemap until the owner
 * approves a campaign. No ad accounts, pixels or spend are connected.
 */
export type Campaign = { slug: string; locale: Locale; market: Market; service: ServiceSlug; industry: IndustrySlug; demo: DemoId };

export const CAMPAIGNS: Campaign[] = [
  { slug: "il-ar-wholesale", locale: "ar", market: "IL", service: "wholesale", industry: "distributors", demo: "b2b" },
  { slug: "il-he-wholesale", locale: "he", market: "IL", service: "wholesale", industry: "distributors", demo: "b2b" },
  { slug: "ae-ar-field", locale: "ar", market: "AE", service: "field-service", industry: "contractors", demo: "field" },
  { slug: "ae-en-field", locale: "en", market: "AE", service: "field-service", industry: "contractors", demo: "field" },
  { slug: "sa-ar-wholesale", locale: "ar", market: "SA", service: "wholesale", industry: "distributors", demo: "b2b" },
];
