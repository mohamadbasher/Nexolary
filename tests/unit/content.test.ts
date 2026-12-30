import { describe, expect, it } from "vitest";
import { getDict } from "@/content";
import { LOCALES } from "@/lib/i18n";
import { DEMO_IDS, GROUP_ORDER, INDUSTRIES, INDUSTRY_SLUGS, SERVICES, SERVICE_IDS } from "@/content/catalog";
import { containsPrice } from "@/lib/content-guard";
import { demoStrings } from "@/features/demos/strings";
import { CAMPAIGNS } from "@/content/campaigns";
import { getStart } from "@/content/start";
import { START_OFFERS, START_SERVICE } from "@/content/start/types";

function strings(v: unknown, path = "", out: [string, string][] = []): [string, string][] {
  if (typeof v === "string") out.push([path, v]);
  else if (Array.isArray(v)) v.forEach((x, i) => strings(x, `${path}[${i}]`, out));
  else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) strings(x, path ? `${path}.${k}` : k, out);
  return out;
}
/* Plural forms differ by language on purpose (Arabic has six, Hebrew three, English two),
   so a plural set counts as one unit and the extra `_two`/`_few`… demo keys are ignored. */
const PLURAL_KEY = /^(zero|one|two|few|many|other|=\d+)$/;
const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;
function shape(v: unknown): unknown {
  if (typeof v === "string") return "s";
  if (Array.isArray(v)) return v.map(shape);
  if (v && typeof v === "object") {
    const keys = Object.keys(v);
    if (keys.includes("other") && keys.every((k) => PLURAL_KEY.test(k))) return "plural";
    return Object.fromEntries(Object.entries(v).filter(([k]) => !PLURAL_SUFFIX.test(k)).sort().map(([k, x]) => [k, shape(x)]));
  }
  return typeof v;
}

describe("catalog", () => {
  it("has 17 services, 8 demos, 7 industries; every service is in exactly one group", () => {
    expect(SERVICES).toHaveLength(17);
    expect(SERVICE_IDS).toHaveLength(17);
    expect(DEMO_IDS).toHaveLength(8);
    expect(INDUSTRY_SLUGS).toHaveLength(7);
    const grouped = GROUP_ORDER.flat();
    expect(new Set(grouped).size).toBe(17);
    expect([...grouped].sort()).toEqual([...SERVICE_IDS].sort());
    for (const i of INDUSTRIES) expect(DEMO_IDS).toContain(i.demo);
  });
});

describe.each(LOCALES)("dictionary %s", (locale) => {
  const d = getDict(locale);
  const all = strings(d);
  it("covers every service, industry and demo with non-empty copy", () => {
    for (const s of SERVICES) {
      const c = d.services[s.slug];
      expect(c.title && c.h1 && c.intro).toBeTruthy();
      expect(c.deliverables.length).toBeGreaterThanOrEqual(3);
      expect(c.faqs).toHaveLength(3);
    }
    for (const slug of INDUSTRY_SLUGS) expect(d.industries[slug].timeline).toHaveLength(4);
    for (const id of DEMO_IDS) expect(d.demos[id].title).toBeTruthy();
    for (const [p, s] of all) expect(s.trim(), p).not.toBe("");
  });
  it("has the same structure as English", () => {
    expect(shape(d)).toEqual(shape(getDict("en")));
  });
  it("publishes no prices, currencies or forbidden claims", () => {
    for (const [p, s] of all) {
      expect(containsPrice(s), `${locale}:${p} → ${s}`).toBe(false);
      expect(/24\/7|unlimited|ללא הגבלה|غير محدود|TODO|lorem/i.test(s), `${locale}:${p}`).toBe(false);
    }
  });
  it("demo strings exist for every notice code and contain no prices", () => {
    const ds = strings(demoStrings(locale));
    expect(shape(demoStrings(locale))).toEqual(shape(demoStrings("en")));
    for (const [p, s] of ds) expect(containsPrice(s), p).toBe(false);
  });
});

describe("campaigns", () => {
  it("reference real services, industries and demos", () => {
    for (const c of CAMPAIGNS) {
      expect(SERVICES.some((s) => s.slug === c.service)).toBe(true);
      expect(INDUSTRY_SLUGS).toContain(c.industry);
      expect(DEMO_IDS).toContain(c.demo);
    }
  });
});

describe("ad landing pages (/start/…)", () => {
  it("have the same shape in all three languages, no prices, no empty text", () => {
    const shape = (l: (typeof LOCALES)[number]) => strings(getStart(l)).map(([p]) => p).join("|");
    for (const l of LOCALES) {
      expect(shape(l)).toBe(shape("en"));
      for (const [p, s] of strings(getStart(l))) {
        expect(s.trim(), `${l} ${p}`).not.toBe("");
        expect(containsPrice(s), `${l} ${p}: ${s}`).toBe(false);
      }
    }
  });
  it("cover apps, websites and online shops, each pre-selecting a real service", () => {
    expect([...START_OFFERS]).toEqual(["apps", "websites", "online-shops"]);
    for (const o of START_OFFERS) expect(SERVICES.some((s) => s.slug === START_SERVICE[o])).toBe(true);
  });
});

describe("price guard", () => {
  it("catches currency and price wording", () => {
    for (const s of ["₪ 5,000", "from $99", "500 ILS", "2000 ש\"ח", "١٠٠٠ شيكل", "AED 300", "100 ريال"]) expect(containsPrice(s), s).toBe(true);
    for (const s of ["Request a proposal", "اطلب عرضاً", "בקשו הצעה"]) expect(containsPrice(s), s).toBe(false);
  });
});
