import type { Metadata } from "next";
import { DEFAULT_LOCALE, LOCALES, OG_LOCALE, type Locale } from "./i18n";

/**
 * Canonical origin. Evidence (2026-12-22): http:// redirects to the apex
 * https://nexolary.com and both apex and www answer 200. The apex is chosen;
 * www → apex must be set as a redirect on the host (see docs/release.md).
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://nexolary.com").replace(/\/$/, "");

export function absolute(path: string): string {
  return `${SITE_URL}${path}`;
}

type PageMeta = { locale: Locale; path: string; title: string; description: string; noindex?: boolean };

/** Self-canonical per locale, reciprocal hreflang for ar/he/en and x-default → Hebrew. */
export function pageMetadata({ locale, path, title, description, noindex }: PageMeta): Metadata {
  const languages: Record<string, string> = {};
  for (const l of LOCALES) languages[l] = absolute(`/${l}${path}`);
  languages["x-default"] = absolute(`/${DEFAULT_LOCALE}${path}`);
  return {
    title,
    description,
    metadataBase: new URL(SITE_URL),
    alternates: noindex ? undefined : { canonical: absolute(`/${locale}${path}`), languages },
    robots: noindex ? { index: false, follow: false } : undefined,
    openGraph: {
      title, description, type: "website", siteName: "Nexolary", locale: OG_LOCALE[locale],
      url: absolute(`/${locale}${path}`),
      images: [{ url: absolute(`/og/${locale}.png`), width: 1200, height: 630, alt: "Nexolary" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [absolute(`/og/${locale}.png`)] },
  };
}

/** Escape JSON for safe inline <script type="application/ld+json">. */
export function jsonLd(data: unknown): string {
  return JSON.stringify(data).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/&/g, "\\u0026");
}
