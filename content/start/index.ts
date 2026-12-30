import type { Locale } from "@/lib/i18n";
import ar from "./ar";
import en from "./en";
import he from "./he";
import type { StartCopy } from "./types";

const START: Record<Locale, StartCopy> = { ar, en, he };

export function getStart(locale: Locale): StartCopy {
  return START[locale];
}
