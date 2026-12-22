import type { Locale } from "@/lib/i18n";
import type { Dict } from "./types";
import ar from "./ar";
import he from "./he";
import en from "./en";

const DICTS: Record<Locale, Dict> = { ar, he, en };

export function getDict(locale: Locale): Dict {
  return DICTS[locale];
}

/** Replace {name} style placeholders. */
export function fmt(template: string, vars: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, k) => String(vars[k] ?? ""));
}

export type { Dict };
