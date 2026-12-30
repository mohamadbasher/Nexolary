import { existsSync, readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";

/** L02/L08: a real browser submission lands once in the admin queue. Local only. */
test("enquiry → receipt → admin shows it once", async ({ page, browser }) => {
  const name = `E2E ${Date.now()} (fictional)`;
  await page.goto("/he/contact?service=erp&demo=erp");
  await page.fill("#f-name", name);
  await page.selectOption("#f-market", "IL");
  await page.locator('input[name="channel"][value="whatsapp"]').check();
  await page.fill("#f-phone", "052-995-0500");
  await page.locator("[data-testid=enquiry-form] button[type=submit]").click();
  await page.fill("#f-notes", "Purchase approvals are slow.");
  await page.check("#f-ack");
  // The marketing box stays hidden until a channel and wording are approved (MARKETING_OPT_IN, privacy notice P12).
  await expect(page.locator("#f-mkt")).toHaveCount(0);
  await page.waitForTimeout(2600);
  await page.locator("[data-testid=enquiry-form] button[type=submit]").click();
  const ref = await page.getByTestId("receipt-ref").innerText();
  expect(ref).toMatch(/^NX-/);

  test.skip(!existsSync(".data/FIRST-LOGIN.local.txt"), "local admin logins not created yet");
  const line = readFileSync(".data/FIRST-LOGIN.local.txt", "utf8").split("\n").find((l) => l.startsWith("owner"))!;
  const [, email, , password] = line.trim().split(/\s+/);
  const admin = await (await browser.newContext()).newPage();
  await admin.goto("/admin/login");
  await admin.fill("#email", email);
  await admin.fill("#password", password);
  await admin.getByRole("button", { name: "دخول" }).click();
  await admin.waitForURL(/\/admin$/);
  await admin.goto(`/admin?q=${encodeURIComponent(ref)}`);
  await expect(admin.getByTestId("lead-table").locator("tbody tr")).toHaveCount(1);
  await expect(admin.getByTestId("lead-table")).toContainText(name);
});

test("unauthenticated admin redirects to login; admin is noindex", async ({ page }) => {
  const r = await page.goto("/admin");
  expect(page.url()).toContain("/admin/login");
  expect(r?.headers()["x-robots-tag"]).toContain("noindex");
});
