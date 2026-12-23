import { expect, test } from "@playwright/test";
import { DEMOS_VISIBLE } from "../../lib/features";

/** While the demos are reworked (lib/features.ts), nothing on the site may point to them. */
test.skip(DEMOS_VISIBLE, "The demos are visible.");

test("the demo pages answer 404 and are not in the sitemap", async ({ page, request }) => {
  for (const p of ["/en/demos", "/he/demos", "/ar/demos/b2b", "/en/demos/field"]) {
    const res = await page.goto(p);
    expect(res?.status(), p).toBe(404);
  }
  await expect(page.locator('a[href$="/demos"]')).toHaveCount(0);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).not.toContain("/demos");
});

test("no page links to a demo or shows a demo button", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  const pages = [
    "/en", "/he", "/ar", "/en/services", "/he/services/mobile", "/ar/services/erp", "/en/industries", "/he/industries/distributors",
    "/ar/industries/founders", "/en/about", "/he/process", "/ar/contact",
  ];
  for (const p of pages) {
    await page.goto(p);
    await expect(page.locator('a[href*="/demos"]'), p).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Try a demo|Try the workflow|Open the demo|All demos/ }), p).toHaveCount(0);
  }
});

test("the header, the phone menu and the home FAQ have no demos", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en");
  await expect(page.locator(".site-header").getByRole("link", { name: "Demos" })).toHaveCount(0);
  await expect(page.locator(".faq details")).toHaveCount(4);
  await expect(page.getByText("Are the demos real products?")).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/ar");
  await page.locator(".menu-btn").click();
  await expect(page.locator("dialog.drawer")).toBeVisible();
  await expect(page.locator('dialog.drawer a[href$="/demos"]')).toHaveCount(0);
});
