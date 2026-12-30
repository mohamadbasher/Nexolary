import { expect, test } from "@playwright/test";

/** A normal desktop browser (the events route ignores automated browsers before it validates anything). */
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

test.describe("home: each section has its own shape", () => {
  test("hero, bento, tiles, timeline, checklist; every section is measured", async ({ page }) => {
    await page.goto("/en");
    await expect(page.locator(".hero .reply-note")).toBeVisible();
    await expect(page.locator("#services .bento-card")).toHaveCount(6);
    await expect(page.locator("#services .svc-chips a")).toHaveCount(17);
    await expect(page.locator("#industries .ind-tiles a")).toHaveCount(8);
    await expect(page.locator("#process .tline > li")).toHaveCount(5);
    await expect(page.locator("#about .own-list li")).toHaveCount(4);
    await expect(page.locator("#contact .reply-note")).toBeVisible();
    for (const id of ["services", "industries", "process", "about", "tech", "faq", "contact"]) {
      await expect(page.locator(`#${id}[data-measure="${id}"]`)).toHaveCount(1);
    }
  });
});

test.describe("floating WhatsApp button", () => {
  for (const loc of ["he", "ar", "en"]) {
    test(`${loc}: opens WhatsApp in a new tab with a greeting`, async ({ page }) => {
      await page.goto(`/${loc}/services`);
      const a = page.locator(".wa-float a");
      await expect(a).toBeVisible();
      await expect(a).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=\S+/);
      await expect(a).toHaveAttribute("aria-label", /\S/);
      await expect(a).toHaveAttribute("target", "_blank");
      await expect(a).toHaveAttribute("rel", /noopener/);
    });
  }
});

test.describe("anonymous visit counts", () => {
  test("nothing is counted until the visitor turns counting on", async ({ page }) => {
    let calls = 0;
    page.on("request", (r) => { if (r.url().endsWith("/api/events")) calls++; });
    await page.goto("/he");
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(1500);
    expect(calls).toBe(0);
  });

  test("an old \"on\" choice from the on-by-default days is not taken as consent", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("nx_consent_v1", JSON.stringify({ analytics: true, at: "2026-12-20T10:00:00.000Z" })));
    let calls = 0;
    page.on("request", (r) => { if (r.url().endsWith("/api/events")) calls++; });
    await page.goto("/en");
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(1500);
    expect(calls).toBe(0);
  });

  test("once turned on, a page view is sent on load with a page key, and nothing identifying", async ({ page }) => {
    // Keep a copy of each beacon body (Playwright cannot read a beacon's Blob), then send it as usual.
    await page.addInitScript(() => localStorage.setItem("nx_consent_v1", JSON.stringify({ analytics: true, v: 2 })));
    await page.addInitScript(() => {
      const w = window as Window & { __beacons?: string[] };
      w.__beacons = [];
      const send = navigator.sendBeacon.bind(navigator);
      navigator.sendBeacon = (url, data) => {
        if (data instanceof Blob) void data.text().then((t) => w.__beacons!.push(t));
        return send(url, data);
      };
    });
    await page.goto("/he/services/erp");
    await expect.poll(() => page.evaluate(() => (window as Window & { __beacons?: string[] }).__beacons!.length)).toBeGreaterThan(0);
    const body = JSON.parse(await page.evaluate(() => (window as Window & { __beacons?: string[] }).__beacons![0]));
    expect(body.name).toBe("page_view");
    expect(body.dims).toMatchObject({ page: "service-erp", locale: "he" });
    expect(Object.keys(body.dims).sort()).toEqual(expect.arrayContaining(["device", "locale", "page"]));
    expect(JSON.stringify(body)).not.toMatch(/https?:|@/);
  });

  test("Privacy settings: off at first, Save my choice turns it on, Continue without counting turns it off", async ({ page }) => {
    await page.goto("/en");
    await page.locator("footer [data-consent-open]").click();
    const dialog = page.locator("dialog[open]");
    const box = dialog.locator('input[type="checkbox"]');
    await expect(box).not.toBeChecked();
    await expect(box).toBeEnabled();
    await expect(dialog.getByRole("link", { name: "What is stored in my browser and for how long?" })).toHaveAttribute("href", "/en/privacy#storage");
    await box.check();
    await dialog.getByRole("button", { name: "Save my choice" }).click();
    await expect(dialog.getByRole("status")).toHaveText("Your choice was saved in this browser. Change it in Privacy settings.");
    expect(JSON.parse((await page.evaluate(() => localStorage.getItem("nx_consent_v1")))!)).toMatchObject({ analytics: true, v: 2 });
    await dialog.getByRole("button", { name: "Continue without counting" }).click();
    await expect(box).not.toBeChecked();
    expect(JSON.parse((await page.evaluate(() => localStorage.getItem("nx_consent_v1")))!)).toMatchObject({ analytics: false, v: 2 });
    await dialog.getByRole("button", { name: "Close" }).click();
    await expect(page.locator("dialog[open]")).toHaveCount(0);
  });

  test("Privacy settings: a GPC signal keeps counting off and the switch disabled", async ({ page }) => {
    await page.addInitScript(() => Object.defineProperty(navigator, "globalPrivacyControl", { get: () => true }));
    await page.goto("/he");
    await page.locator("footer [data-consent-open]").click();
    const dialog = page.locator("dialog[open]");
    await expect(dialog.getByRole("note")).toContainText("GPC");
    await expect(dialog.locator('input[type="checkbox"]')).toBeDisabled();
  });

  test("switching it off in Privacy settings stops all counting", async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem("nx_consent_v1", JSON.stringify({ analytics: false, v: 2 })));
    let calls = 0;
    page.on("request", (r) => { if (r.url().endsWith("/api/events")) calls++; });
    await page.goto("/he");
    await page.mouse.wheel(0, 3000);
    await page.waitForTimeout(1500);
    expect(calls).toBe(0);
  });

  test("the route rejects other sites, unknown names, free text and bad keys", async ({ request, baseURL }) => {
    const post = (data: unknown, headers: Record<string, string> = {}) =>
      request.post("/api/events", { data: JSON.stringify(data), headers: { "content-type": "application/json", "user-agent": UA, origin: baseURL!, ...headers } });
    expect((await post({ name: "page_view", dims: { page: "home" } }, { origin: "https://evil.example" })).status()).toBe(403);
    expect((await post({ name: "made_up", dims: {} })).status()).toBe(400);
    expect((await post({ name: "page_view", dims: { page: "has spaces" } })).status()).toBe(400);
    expect((await post({ name: "page_view", dims: { page: "https://x.y/z" } })).status()).toBe(400);
    expect((await post({ name: "page_view", dims: { email: "a" } })).status()).toBe(400);
    expect((await post({ name: "page_view", dims: {}, extra: 1 })).status()).toBe(400);
    expect((await post({ name: "page_view", dims: { page: "x".repeat(41) } })).status()).toBe(400);
  });

  test("automated browsers and link previews are answered but not counted", async ({ request, baseURL }) => {
    for (const ua of ["Googlebot/2.1", "HeadlessChrome/131", "WhatsApp/2.23", "facebookexternalhit/1.1"]) {
      const r = await request.post("/api/events", { data: JSON.stringify({ name: "made_up" }), headers: { "content-type": "application/json", "user-agent": ua, origin: baseURL! } });
      expect(r.status()).toBe(204); // short-circuits before validation: nothing is parsed or stored
    }
  });
});
