/** Flags currency and price wording. Used by tests over all dictionaries and by the content review. */
const PRICE_RE = /[₪$€£]|\b(ILS|NIS|AED|SAR|USD|EUR|QAR|KWD|BHD|OMR)\b|ש"ח|ש״ח|שקל|דולר|شيكل|شيقل|درهم|ريال|دولار|دينار|\bper month\b|\/mo\b/i;
export function containsPrice(text: string): boolean {
  return PRICE_RE.test(text);
}

/** Reads a dot path (e.g. "home.hero") from an object; returns the string or undefined. */
export function readPath(obj: unknown, path: string): string | undefined {
  let cur: unknown = obj;
  for (const part of path.split(".")) {
    if (cur === null || typeof cur !== "object" || !/^[A-Za-z0-9_-]+$/.test(part)) return undefined;
    cur = (cur as Record<string, unknown>)[part];
  }
  return typeof cur === "string" ? cur : undefined;
}
