import { expect, test, type Page } from "@playwright/test";
import { DEMOS_VISIBLE } from "../../lib/features";

/** Desktop header: mega menus, language switcher, sticky glass. Mobile: accordion drawer. */
/** The header sets data-scrolled once React has hydrated it: wait for that before interacting. */
const ready = (page: Page) => expect(page.locator(".site-header")).toHaveAttribute("data-scrolled", /true|false/);
const desktop = async (page: Page, path: string) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(path);
  await ready(page);
};
const panel = (page: Page, i: number) => page.locator(".mega").nth(i);

test.describe("mega menus (desktop)", () => {
  test("hover opens services; all 17 services link to their pages; Escape closes", async ({ page }) => {
    await desktop(page, "/en");
    const trigger = page.getByRole("button", { name: "Services" });
    await expect(trigger).toHaveAttribute("aria-expanded", "false");
    await trigger.hover();
    await expect(trigger).toHaveAttribute("aria-expanded", "true");
    await expect(panel(page, 0)).toBeVisible();
    const links = panel(page, 0).locator(".mega-cols a");
    await expect(links).toHaveCount(17);
    const hrefs = await links.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
    expect(new Set(hrefs).size).toBe(17);
    for (const h of hrefs) expect(h).toMatch(/^\/en\/services\/[a-z-]+$/);
    // Moving the pointer down into the panel keeps it open.
    await panel(page, 0).locator(".mega-link").first().hover();
    await page.waitForTimeout(400);
    await expect(panel(page, 0)).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(panel(page, 0)).toBeHidden();
  });

  test("hover opens industries (7 + all), only one menu at a time, outside click closes", async ({ page }) => {
    await desktop(page, "/he");
    await page.getByRole("button", { name: "שירותים" }).hover();
    await expect(panel(page, 0)).toBeVisible();
    await page.getByRole("button", { name: "לפי ענף" }).hover();
    await expect(panel(page, 1)).toBeVisible();
    await expect(panel(page, 0)).toBeHidden();
    await expect(panel(page, 1).locator("a")).toHaveCount(8);
    await page.mouse.click(700, 860);
    await expect(panel(page, 1)).toBeHidden();
  });

  test("keyboard: ArrowDown enters the menu, links navigate", async ({ page }) => {
    await desktop(page, "/ar");
    const trigger = page.getByRole("button", { name: "الخدمات" });
    await trigger.focus();
    await page.keyboard.press("ArrowDown");
    const first = panel(page, 0).locator(".mega-link").first();
    await expect(first).toBeFocused();
    await page.keyboard.press("ArrowDown");
    await expect(panel(page, 0).locator(".mega-link").nth(1)).toBeFocused();
    await page.keyboard.press("Escape");
    await expect(trigger).toBeFocused();
    await expect(panel(page, 0)).toBeHidden();
    await page.keyboard.press("ArrowDown");
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/\/ar\/services\/websites$/);
    await expect(page.getByRole("button", { name: "الخدمات" })).toHaveAttribute("aria-expanded", "false");
  });

  test("panels stay inside the viewport", async ({ page }) => {
    for (const w of [1280, 1920]) {
      await page.setViewportSize({ width: w, height: 760 });
      await page.goto("/he");
      await ready(page);
      for (const [i, name] of [[0, "שירותים"], [1, "לפי ענף"]] as const) {
        await page.getByRole("button", { name }).hover();
        await page.waitForTimeout(350);
        const box = (await panel(page, i).boundingBox())!;
        expect(box.x, `${w} ${name}`).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, `${w} ${name}`).toBeLessThanOrEqual(w);
        expect(box.y + box.height, `${w} ${name}`).toBeLessThanOrEqual(760);
      }
    }
  });
});

test.describe("language switcher", () => {
  test("native names, check on the active one, keeps the page and remembers the choice", async ({ page, context }) => {
    await desktop(page, "/he/services/erp");
    const btn = page.locator(".lang-btn");
    await expect(btn).toContainText("עברית");
    await btn.click();
    const menu = page.locator(".lang-menu");
    await expect(menu).toBeVisible();
    const opts = menu.locator(".lang-opt");
    await expect(opts).toHaveText(["עברית", "العربية", "English"]);
    await expect(menu.locator('[aria-current="true"] .tick')).toHaveCount(1);
    await expect(menu.locator('[aria-current="true"]')).toHaveAttribute("lang", "he");
    await opts.nth(2).click();
    await expect(page).toHaveURL(/\/en\/services\/erp$/);
    await expect(page.locator("html")).toHaveAttribute("dir", "ltr");
    expect((await context.cookies()).find((c) => c.name === "nx_lang")?.value).toBe("en");
    await page.goto("/");
    await expect(page).toHaveURL(/\/en$/);
  });

  test("Escape closes and returns focus", async ({ page }) => {
    await desktop(page, "/ar");
    await page.locator(".lang-btn").click();
    await expect(page.locator(".lang-menu")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator(".lang-menu")).toBeHidden();
    await expect(page.locator(".lang-btn")).toBeFocused();
  });
});

test("header turns to glass after scrolling", async ({ page }) => {
  await desktop(page, "/en");
  const header = page.locator(".site-header");
  await expect(header).toHaveAttribute("data-scrolled", "false");
  await page.mouse.wheel(0, 600);
  await expect(header).toHaveAttribute("data-scrolled", "true");
});

test("a mouse click on Services opens the all-services page; the menu still opens on hover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/about");
  await page.locator(".site-header[data-scrolled]").waitFor();
  const trigger = page.getByRole("button", { name: "Services" });
  await trigger.hover();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await trigger.click();
  await expect(page).toHaveURL(/\/en\/services$/);
  await expect(page.locator("h1")).toHaveText(/Services/);
  await expect(page.locator(".svc-group")).toHaveCount(6);
  await expect(page.locator(".svc-card")).toHaveCount(17);
  await expect(page.getByRole("button", { name: "Services" })).toHaveAttribute("aria-expanded", "false");
});

test("a mouse click on Industries opens the all-industries page; the menu still opens on hover", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/ar/about");
  await page.locator(".site-header[data-scrolled]").waitFor();
  const trigger = page.getByRole("button", { name: "حسب المجال" });
  await trigger.hover();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(panel(page, 1).locator("a")).toHaveCount(8);
  await trigger.click();
  await expect(page).toHaveURL(/\/ar\/industries$/);
  await expect(page.getByRole("button", { name: "حسب المجال" })).toHaveAttribute("aria-expanded", "false");
});

test("industries page: one band per industry, in the services-page style", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/en/industries");
  await expect(page.locator(".jump-pills a")).toHaveCount(7);
  const bands = page.locator("section.svc-group");
  await expect(bands).toHaveCount(7);
  const first = page.locator("section#distributors");
  await expect(first.locator("h2")).toHaveText("Importers and wholesalers");
  await expect(first.locator(".ix-steps li")).toHaveCount(4);
  await expect(first.locator(".svc-chips a")).toHaveCount(4);
  await expect(first.getByRole("link", { name: "Learn more" })).toHaveAttribute("href", "/en/industries/distributors");
  if (DEMOS_VISIBLE) await expect(first.getByRole("link", { name: "Try the workflow" })).toHaveAttribute("href", "/en/demos/b2b");
  else await expect(first.getByRole("link", { name: "Try the workflow" })).toHaveCount(0);
  // The coloured line sits between bands (and above the closing box), not above the first band.
  const lines = await page.locator("section.svc-group, section.fx-cta").evaluateAll((els) => els.map((s) => getComputedStyle(s, "::before").content !== "none"));
  expect(lines).toEqual([false, true, true, true, true, true, true, true]);
  await page.getByRole("link", { name: "Product founders" }).click();
  await expect(page).toHaveURL(/#founders$/);
});

test("hero: new headline and a single call to action", async ({ page }) => {
  await desktop(page, "/en");
  await expect(page.locator("h1")).toHaveText("Technology that moves your business forward.");
  const actions = page.locator(".hero-actions a");
  await expect(actions).toHaveCount(1);
  await expect(actions).toHaveText("Tell us about your project");
  await expect(actions).toHaveAttribute("href", "/en/contact");
});

test("mobile drawer: services and industries are accordions", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/he");
  await ready(page);
  await page.locator(".menu-btn").click();
  const acc = page.locator(".acc-btn").first();
  await expect(acc).toHaveAttribute("aria-expanded", "false");
  await expect(page.locator(".acc-panel").first().locator("a").first()).toBeHidden();
  await acc.click();
  await expect(acc).toHaveAttribute("aria-expanded", "true");
  const links = page.locator(".acc-panel").first().locator(".acc-link");
  await expect(links).toHaveCount(17);
  await links.nth(3).click();
  await expect(page).toHaveURL(/\/he\/services\/mobile$/);
  await expect(page.locator("dialog.drawer")).toBeHidden();
});

test("about page: the owner's story, four principle cards, founder block hidden until real details", async ({ page }) => {
  for (const loc of ["en", "he", "ar"]) {
    await desktop(page, `/${loc}/about`);
    await expect(page.locator("h1 .grad")).toHaveCount(1);
    await expect(page.locator(".about-story p")).toHaveCount(4);
    const cards = page.locator(".about-values > li");
    await expect(cards).toHaveCount(4);
    for (let i = 0; i < 4; i++) {
      await expect(cards.nth(i).locator(".icon-tile svg")).toHaveCount(1);
      await expect(cards.nth(i).locator("h3")).not.toBeEmpty();
    }
    await expect(page.locator(".founder")).toHaveCount(0);
  }
  await expect(page.locator(".about-values h3").first()).toHaveText("حلول مخصّصة");
});
