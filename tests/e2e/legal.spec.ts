import { expect, test } from "@playwright/test";
import { getLegal } from "../../content/legal";
import { LEGAL_FACTS } from "../../content/legal/facts";

/** The three legal pages in three languages, built from the owner's legal package (content/legal/). */
const KINDS = ["privacy", "terms", "accessibility"] as const;
const LOCALES = ["ar", "he", "en"] as const;

for (const locale of LOCALES) {
  for (const kind of KINDS) {
    test(`${locale}/${kind}: one H1, group H2s, item H3s, no internal ids, links in both directions`, async ({ page }) => {
      const doc = getLegal(locale)[kind];
      const res = await page.goto(`/${locale}/${kind}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", locale);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "en" ? "ltr" : "rtl");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(doc.title);
      // Operator card + one H2 per group; one H3 per item.
      await expect(page.locator(".legal-body > section > h2")).toHaveCount(doc.groups.length);
      await expect(page.locator(".legal-facts h2")).toHaveCount(1);
      // Site operator box: business name, email, phone and the date only (owner decision 2026-12-25).
      const f = getLegal(locale).fields;
      await expect(page.locator(".legal-facts dt")).toHaveText([f.businessName, f.businessEmail, f.businessPhone, kind === "accessibility" ? f.lastUpdated : f.effectiveDate]);
      await expect(page.locator(".legal-facts dd").first()).toHaveText("Nexolary");
      await expect(page.locator(".legal-item > h3")).toHaveCount(doc.groups.reduce((n, g) => n + g.items.length, 0));
      // Internal ids and package keys never show.
      const text = await page.locator("main").innerText();
      expect(text).not.toMatch(/\b[PTAU]\d\d\b|requiredInserts|BLOCKED_REVIEW|:after|:before/);
      // Published contacts are real links, read left to right.
      const mail = page.locator('main a[href="mailto:info@nexolary.com"]').first();
      const tel = page.locator('main a[href="tel:+972529950500"]').first();
      await expect(mail).toHaveAttribute("dir", "ltr");
      await expect(tel).toHaveAttribute("dir", "ltr");
      await expect(tel).toHaveText("+972 52-995-0500");
      // Same document in the other languages (canonical + alternates).
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", new RegExp(`/${locale}/${kind}$`));
      for (const l of LOCALES) await expect(page.locator(`link[rel="alternate"][hreflang="${l}"]`)).toHaveAttribute("href", new RegExp(`/${l}/${kind}$`));
      // The draft banner stays until the owner and counsel sign off (the release check blocks publishing).
      await expect(page.locator(".draft-banner")).toHaveCount(1);
      // The date row shows the owner's date in the page language.
      const iso = (kind === "accessibility" ? LEGAL_FACTS.dates.accessibility.lastUpdated : LEGAL_FACTS.dates[kind].effective) as string;
      const shown = new Intl.DateTimeFormat(`${locale === "en" ? "en-GB" : locale}-u-nu-latn`, { dateStyle: "long", timeZone: "UTC" }).format(new Date(`${iso}T12:00:00Z`));
      await expect(page.locator(".legal-facts dd").last()).toContainText(shown);
      await expect(page.locator(".legal-facts .legal-pending-mark")).toHaveCount(0);
    });
  }
}

test("privacy: storage table lists what the site stores, and its button opens Privacy settings", async ({ page }) => {
  await page.goto("/en/privacy");
  const rows = page.locator("#storage tbody tr");
  await expect(rows).toHaveCount(5);
  await expect(rows.locator("th code")).toHaveText(["nx_lang", "nx_market", "nx_consent_v1", "nx_enquiry_draft_v1", "nx_enquiry_attempt_v1"]);
  // Pending tables are announced as such, not left as dangling references.
  for (const id of ["processing", "recipients", "retention", "rights"]) await expect(page.locator(`#${id} .legal-pending`)).toHaveCount(1);
  // "See:" links point at real targets on the page.
  for (const href of await page.locator(".legal-see a[href^='#']").evaluateAll((as) => as.map((a) => a.getAttribute("href")))) {
    await expect(page.locator(href as string)).toHaveCount(1);
  }
  const btn = page.locator("#privacy-settings button");
  await btn.click();
  const dialog = page.locator("dialog.modal[open]");
  await expect(dialog).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(btn).toBeFocused();
});

test("legal pages: same route when switching language, no sideways scroll on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 780 });
  for (const kind of KINDS) {
    await page.goto(`/ar/${kind}`);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    await expect(page.locator(`a.lang-opt[hreflang="he"]`).first()).toHaveAttribute("href", `/he/${kind}`);
    await expect(page.locator(`a.lang-opt[hreflang="en"]`).first()).toHaveAttribute("href", `/en/${kind}`);
  }
});
