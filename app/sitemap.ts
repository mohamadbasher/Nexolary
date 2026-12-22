import type { MetadataRoute } from "next";
import { LOCALES, DEFAULT_LOCALE } from "@/lib/i18n";
import { DEMO_IDS, INDUSTRY_SLUGS, SERVICES } from "@/content/catalog";
import { absolute } from "@/lib/seo";

/** Every indexable page in all three languages, with hreflang alternates. Campaign previews are excluded. */
export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "", "/services", "/industries", "/demos", "/about", "/process", "/contact", "/privacy", "/terms", "/accessibility",
    ...SERVICES.map((s) => `/services/${s.slug}`),
    ...INDUSTRY_SLUGS.map((s) => `/industries/${s}`),
    ...DEMO_IDS.map((id) => `/demos/${id}`),
  ];
  const lastModified = new Date("2026-12-22");
  return paths.flatMap((p) => LOCALES.map((l) => ({
    url: absolute(`/${l}${p}`),
    lastModified,
    changeFrequency: "monthly" as const,
    priority: p === "" ? 1 : p.split("/").length === 2 ? 0.8 : 0.6,
    alternates: { languages: { ...Object.fromEntries(LOCALES.map((x) => [x, absolute(`/${x}${p}`)])), "x-default": absolute(`/${DEFAULT_LOCALE}${p}`) } },
  })));
}
