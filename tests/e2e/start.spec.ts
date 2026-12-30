import { expect, test } from "@playwright/test";
import { getStart } from "../../content/start";
import { START_OFFERS, START_SERVICE } from "../../content/start/types";

/** Ad landing pages for new businesses: /{locale}/start/{apps|websites|online-shops}. */
const LOCALES = ["he", "ar", "en"] as const;

for (const locale of LOCALES) {
  for (const offer of START_OFFERS) {
    test(`${locale}/start/${offer}: one H1, noindex, form button with service and source, WhatsApp, no sideways scroll`, async ({ page }) => {
      const o = getStart(locale).offers[offer];
      const ui = getStart(locale).ui;
      await page.setViewportSize({ width: 320, height: 800 });
      const res = await page.goto(`/${locale}/start/${offer}`);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("dir", locale === "en" ? "ltr" : "rtl");
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(o.h1);
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
      const ctas = page.getByRole("link", { name: ui.cta });
      await expect(ctas).toHaveCount(2);
      for (const a of await ctas.all()) await expect(a).toHaveAttribute("href", `/${locale}/contact?service=${START_SERVICE[offer]}&src=start-${offer}`);
      await expect(page.getByRole("link", { name: ui.whatsapp }).first()).toHaveAttribute("href", /^https:\/\/wa\.me\//);
      await expect(page.locator(".start-included li")).toHaveCount(o.included.length);
      await expect(page.locator(".faq details")).toHaveCount(o.faqs.length);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
      const text = await page.locator("main").innerText();
      expect(text).not.toMatch(/[₪$€]|ש"ח|شيكل/);
    });
  }
}

test("an ad link's ?src= is joined to the page source in the enquiry", async ({ page }) => {
  await page.goto("/he/start/apps?src=meta");
  await page.getByRole("link", { name: getStart("he").ui.cta }).first().click();
  await page.waitForURL(/\/he\/contact\?/);
  expect(new URL(page.url()).searchParams.get("src")).toBe("start-apps-meta");
  expect(new URL(page.url()).searchParams.get("service")).toBe("mobile");
});

test("an odd ?src= is ignored", async ({ page }) => {
  await page.goto("/ar/start/online-shops?src=Bad%20Value");
  await page.getByRole("link", { name: getStart("ar").ui.cta }).first().click();
  await page.waitForURL(/\/ar\/contact\?/);
  expect(new URL(page.url()).searchParams.get("src")).toBe("start-online-shops");
});

test("landing pages stay out of the sitemap and the menus", async ({ page, request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  expect(xml).not.toContain("/start/");
  await page.goto("/he");
  expect(await page.locator('header a[href*="/start/"], footer a[href*="/start/"]').count()).toBe(0);
});
