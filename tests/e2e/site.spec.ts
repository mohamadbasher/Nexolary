import { expect, test } from "@playwright/test";
import { DEMOS_VISIBLE } from "../../lib/features";

test.describe("M/V locales and routing", () => {
  for (const [loc, dir] of [["ar", "rtl"], ["he", "rtl"], ["en", "ltr"]] as const) {
    test(`${loc} has lang/dir and one h1`, async ({ page }) => {
      await page.goto(`/${loc}`);
      await expect(page.locator("html")).toHaveAttribute("lang", loc);
      await expect(page.locator("html")).toHaveAttribute("dir", dir);
      await expect(page.locator("h1")).toHaveCount(1);
    });
  }
  test("/ serves the Hebrew home with legacy anchors", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "he");
    for (const id of ["top", "services", "about", "tech", "process", "contact"]) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await page.goto("/#services");
    await expect(page.locator("#services")).toBeInViewport();
  });
  test("unknown paths return a localized 404", async ({ page }) => {
    for (const [url, lang] of [["/en/nope", "en"], ["/ar/services/nope", "ar"], ["/old-page", "he"]] as const) {
      const r = await page.goto(url);
      expect(r?.status()).toBe(404);
      await expect(page.locator("html")).toHaveAttribute("lang", lang);
    }
  });
  test("canonical, hreflang and no price structured data", async ({ page }) => {
    await page.goto("/ar/services/wholesale");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://nexolary.com/ar/services/wholesale");
    await expect(page.locator('link[rel="alternate"][hreflang="x-default"]')).toHaveAttribute("href", "https://nexolary.com/he/services/wholesale");
    const ld = (await page.locator('script[type="application/ld+json"]').allTextContents()).join(" ");
    expect(ld).toContain('"Service"');
    expect(ld).not.toMatch(/Offer|price|priceRange|aggregateRating/i);
  });
  test("campaign previews are noindex", async ({ page }) => {
    await page.goto("/he/campaigns/il-he-wholesale");
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
    await expect(page.getByTestId("campaign-badge")).toBeVisible();
  });
});

test.describe("L01 link crawl", () => {
  test("every sitemap page and every internal link answers 200", async ({ request, baseURL }) => {
    const xml = await (await request.get("/sitemap.xml")).text();
    const pages = [...xml.matchAll(/<loc>https:\/\/nexolary\.com([^<]+)<\/loc>/g)].map((m) => m[1]);
    // 42 pages × 3 languages; the 9 demo pages per language are left out while the demos are hidden.
    expect(pages.length).toBe(DEMOS_VISIBLE ? 126 : 99);
    const seen = new Set<string>();
    const bad: string[] = [];
    for (const p of pages) {
      const res = await request.get(p);
      if (res.status() !== 200) { bad.push(`${p} ${res.status()}`); continue; }
      const html = await res.text();
      for (const m of html.matchAll(/href="(\/[^"#?]*)/g)) seen.add(m[1]);
      // Visible text only: framework payloads use "$1"-style markers.
      const text = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ");
      expect(text, p).not.toMatch(/₪|\bILS\b|\bAED\b|\$\s?\d/);
    }
    for (const l of seen) {
      if (pages.includes(l) || l.startsWith("/_next") || l.startsWith("/brand") || l.startsWith("/og") || l === "/icon.svg") continue;
      const r = await request.get(l);
      if (r.status() !== 200) bad.push(`${l} ${r.status()}`);
    }
    expect(bad, `base ${baseURL}`).toEqual([]);
  });
});

test.describe("V a11y basics", () => {
  test("skip link moves focus to main", async ({ page }) => {
    await page.goto("/en");
    await page.keyboard.press("Tab");
    await expect(page.locator(".skip-link")).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#main")).toBeFocused();
  });
  test("mobile menu opens and closes with Escape", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 800 });
    await page.goto("/ar");
    await page.locator(".menu-btn").click();
    await expect(page.locator("dialog.drawer")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("dialog.drawer")).toBeHidden();
  });
  test("no horizontal scroll at 320px", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    for (const p of ["/ar", "/he/contact", DEMOS_VISIBLE ? "/en/demos/field" : "/en/industries"]) {
      await page.goto(p);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow, p).toBeLessThanOrEqual(1);
    }
  });
});
