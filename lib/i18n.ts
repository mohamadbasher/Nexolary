export const LOCALES = ["ar", "he", "en"] as const;
export type Locale = (typeof LOCALES)[number];

/** Hebrew stays the default: the legacy site and its search history are Hebrew. */
export const DEFAULT_LOCALE: Locale = "he";
/** Functional cookie: the language a visitor picked in the switcher (used only for the bare "/" address). */
export const LOCALE_COOKIE = "nx_lang";

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

export function dirOf(locale: Locale): "rtl" | "ltr" {
  return locale === "en" ? "ltr" : "rtl";
}

/** Build a locale-prefixed path. `path` starts with "/" or is empty for home. */
export function href(locale: Locale, path = ""): string {
  return `/${locale}${path === "/" ? "" : path}`;
}

/** Swap the locale segment of a pathname, keeping the rest of the resource. */
export function switchLocalePath(pathname: string, to: Locale): string {
  const parts = pathname.split("/");
  if (isLocale(parts[1])) {
    parts[1] = to;
    return parts.join("/") || `/${to}`;
  }
  return `/${to}${pathname === "/" ? "" : pathname}`;
}

export const LOCALE_NAMES: Record<Locale, string> = {
  ar: "العربية",
  he: "עברית",
  en: "English",
};

export const OG_LOCALE: Record<Locale, string> = {
  ar: "ar_IL",
  he: "he_IL",
  en: "en_US",
};
