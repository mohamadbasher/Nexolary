import type { Locale } from "@/lib/i18n";
import ar from "./ar";
import en from "./en";
import he from "./he";
import type { LegalContent } from "./types";

const LEGAL: Record<Locale, LegalContent> = { ar, en, he };

export function getLegal(locale: Locale): LegalContent {
  return LEGAL[locale];
}
