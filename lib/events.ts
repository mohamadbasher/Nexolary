/** Allowlisted first-party event names (shared by the client tracker and the /api/events route). */
export const EVENT_NAMES = ["page_view", "section_view", "demo_start", "demo_complete", "brief_start", "contact_click"] as const;
export type EventName = (typeof EVENT_NAMES)[number];

/** Home-page sections counted by `section_view` (ids of the sections on the home page). */
export const HOME_SECTIONS = ["services", "industries", "process", "about", "tech", "faq", "contact"] as const;

/** Where a visit came from, reduced to a category. The referrer URL itself is never sent or stored. */
export const SOURCES = ["direct", "google", "bing", "facebook", "instagram", "whatsapp", "linkedin", "tiktok", "x", "youtube", "email", "other"] as const;
export type Source = (typeof SOURCES)[number];

export function sourceOf(referrer: string, ownHost: string): Source | null {
  if (!referrer) return "direct";
  let host: string;
  try { host = new URL(referrer).hostname.toLowerCase().replace(/^www\./, ""); } catch { return "other"; }
  if (!host) return "other";
  if (host === ownHost.toLowerCase().replace(/^www\./, "")) return null; // moving inside the site is not a new visit source
  const labels = host.split(".");
  // A plain name matches any label of the host ("lm.facebook.com"); a dotted name matches the host or its subdomains.
  const has = (...names: string[]) => names.some((n) => (n.includes(".") ? host === n || host.endsWith(`.${n}`) : labels.includes(n)));
  if (has("mail.google.com", "outlook.live.com", "outlook.office.com", "outlook.office365.com", "mail.yahoo.com")) return "email";
  if (has("google")) return "google";
  if (has("bing")) return "bing";
  if (has("facebook", "fb")) return "facebook";
  if (has("instagram")) return "instagram";
  if (has("whatsapp", "wa.me")) return "whatsapp";
  if (has("linkedin", "lnkd.in")) return "linkedin";
  if (has("tiktok")) return "tiktok";
  if (has("t.co", "x.com", "twitter")) return "x";
  if (has("youtube", "youtu.be")) return "youtube";
  return "other";
}

/**
 * Turns a public path into a short page key, e.g. "/he/services/erp" → "service-erp".
 * Only known shapes are kept; anything else is "other", so no free text or query string is ever recorded.
 */
export function pageKeyOf(pathname: string): string {
  const parts = pathname.split("?")[0].split("#")[0].split("/").filter(Boolean);
  if (["ar", "he", "en"].includes(parts[0])) parts.shift();
  const slug = (s: string | undefined) => (s && /^[a-z0-9-]{1,30}$/.test(s) ? s : null);
  if (parts.length === 0) return "home";
  const [a, b] = parts;
  const single: Record<string, string> = {
    services: "services", industries: "industries", demos: "demos", about: "about", process: "process",
    contact: "contact", privacy: "privacy", terms: "terms", accessibility: "accessibility",
  };
  if (parts.length === 1 && single[a]) return single[a];
  if (parts.length === 2 && slug(b)) {
    if (a === "services") return `service-${b}`;
    if (a === "industries") return `industry-${b}`;
    if (a === "demos") return `demo-${b}`;
    if (a === "campaigns") return `campaign-${b}`.slice(0, 40);
    if (a === "start") return `start-${b}`.slice(0, 40);
  }
  return "other";
}
