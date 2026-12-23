/**
 * Number-aware text. Arabic has six plural forms, Hebrew three and English two, so a
 * count is never glued to one fixed word ("1 fields", "נשארו 1"). Keys are the CLDR
 * categories that Intl.PluralRules returns; `zero` is also used for 0 in any language
 * when it is given, and an exact key such as "=3" wins over everything (for languages
 * that write small numbers as words). `{n}` in the chosen form is replaced with the number.
 */
export type PluralForms = {
  zero?: string; one?: string; two?: string; few?: string; many?: string; other: string;
  [exact: `=${number}`]: string | undefined;
};

const rules = new Map<string, Intl.PluralRules>();

export function plural(locale: string, n: number, forms: PluralForms): string {
  let pr = rules.get(locale);
  if (!pr) { pr = new Intl.PluralRules(locale); rules.set(locale, pr); }
  const exact = forms[`=${n}`];
  const cat = (n === 0 && forms.zero !== undefined ? "zero" : pr.select(n)) as "zero" | "one" | "two" | "few" | "many" | "other";
  return (exact ?? forms[cat] ?? forms.other).replace(/\{n\}/g, String(n));
}

/** The same, reading `<key>_one`, `<key>_two`… from a flat string table (the demo strings). */
export function pluralOf(locale: string, table: Record<string, string>, key: string, n: number): string {
  const f = (c: string) => table[`${key}_${c}`];
  return plural(locale, n, { zero: f("zero"), one: f("one"), two: f("two"), few: f("few"), many: f("many"), other: f("other") ?? table[key] ?? "" });
}
