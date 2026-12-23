import { expect, test, type Page } from "@playwright/test";
import { DEMOS_VISIBLE } from "../../lib/features";

// Paused while the demos are hidden; they run again when DEMOS_VISIBLE is true.
test.skip(!DEMOS_VISIBLE, "The demos are hidden (lib/features.ts).");

const status = (p: Page) => p.getByTestId("demo-status");

test("D01 b2b golden path and store isolation", async ({ page }) => {
  await page.goto("/en/demos/b2b");
  await page.getByRole("button", { name: "Repeat last order" }).click();
  await page.getByRole("button", { name: "Check availability" }).click();
  await expect(status(page)).toContainText("enough stock");
  await page.getByRole("button", { name: "Accept 6" }).click();
  await page.getByRole("button", { name: "Send for staff review" }).click();
  await expect(page.getByTestId("demo-done")).toBeVisible();
  await page.getByRole("button", { name: "Send for staff review" }).click();
  await expect(status(page)).toContainText("not sent twice");
  await page.getByRole("button", { name: "Harbour Kiosk" }).click();
  await expect(page.getByText("No draft for this account yet.")).toBeVisible();
  await page.getByTestId("demo-reset").click();
  await expect(page.getByTestId("demo-done")).toHaveCount(0);
});

test("D02 restaurant: sold out blocks, one ticket", async ({ page }) => {
  await page.goto("/en/demos/restaurant");
  await page.getByRole("button", { name: "Add without onion" }).click();
  await page.getByRole("button", { name: /Halloumi sandwich.*Mark sold out/ }).click();
  await page.getByRole("button", { name: "Send to kitchen" }).click();
  await expect(status(page)).toContainText("sold out");
  await page.getByRole("button", { name: /Replace with/ }).click();
  await page.getByRole("button", { name: "Send to kitchen" }).click();
  await page.getByRole("button", { name: "Send to kitchen" }).click();
  await expect(page.getByTestId("kitchen-ticket")).toContainText("× 1");
  await page.getByRole("button", { name: "Advance status" }).click();
  await page.getByRole("button", { name: "Advance status" }).click();
  await expect(page.getByTestId("demo-done")).toBeVisible();
});

test("D03 shop: last item once, restore once", async ({ page }) => {
  await page.goto("/he/demos/shop");
  await page.locator(".option").first().click();
  await page.locator(".seg button").first().click();
  await page.getByRole("button", { name: "שריינו לאיסוף" }).dblclick();
  await expect(page.getByTestId("prep-card")).toBeVisible();
  await page.getByRole("button", { name: "נסו לשריין יחידה נוספת" }).click();
  await expect(status(page)).toContainText("אזל");
  await page.getByRole("button", { name: "בטלו הזמנה" }).click();
  await expect(page.getByTestId("demo-done")).toBeVisible();
});

test("D04 erp: self-approval blocked, partial receipt", async ({ page }) => {
  await page.goto("/en/demos/erp");
  await page.getByRole("button", { name: "Create request for 12" }).click();
  await page.getByRole("button", { name: /Submit for approval/ }).click();
  await page.getByRole("button", { name: /^Approve/ }).click();
  await expect(status(page)).toContainText("Blocked");
  await page.getByRole("group", { name: "Acting as (demo role)" }).getByRole("button", { name: "Branch manager" }).click();
  await page.getByRole("button", { name: /^Approve/ }).click();
  await page.getByRole("group", { name: "Acting as (demo role)" }).getByRole("button", { name: "Receiving clerk" }).click();
  await page.getByRole("button", { name: /Receive 10/ }).click();
  await expect(page.getByTestId("erp-stock")).toHaveText("10");
  await page.getByRole("button", { name: /Record GRN-1 again/ }).click();
  await expect(page.getByTestId("erp-stock")).toHaveText("10");
});

test("D06 booking: conflict gives alternatives", async ({ page }) => {
  await page.goto("/en/demos/booking");
  await page.getByRole("button", { name: "10:00", exact: true }).click();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await page.getByRole("button", { name: /Switch to Customer B/ }).click();
  await page.getByRole("button", { name: "Confirm booking" }).click();
  await expect(page.getByText("Available times")).toBeVisible();
  await page.getByRole("button", { name: "Cancel Customer A's booking" }).click();
  await expect(page.getByTestId("demo-done")).toBeVisible();
});

test("D07 field: offline report saved once", async ({ page }) => {
  await page.goto("/en/demos/field");
  await page.getByRole("button", { name: "Dispatch to Sami" }).click();
  await page.getByRole("button", { name: "Technician's phone", exact: true }).first().click();
  await page.getByRole("button", { name: "Start job" }).click();
  await page.getByRole("button", { name: /Before photo/ }).click();
  await page.getByRole("button", { name: /Report missing bracket/ }).click();
  await page.getByRole("button", { name: "Simulate signal loss" }).click();
  await page.getByRole("button", { name: "Submit report" }).click();
  await page.getByRole("button", { name: "Submit report" }).click();
  await expect(status(page)).toContainText("won't be sent twice");
  await page.getByRole("button", { name: "Restore connection" }).click();
  await page.locator(".seg").getByRole("button", { name: "Supervisor" }).click();
  await page.getByRole("button", { name: "Close job" }).click();
  await expect(status(page)).toContainText("missing");
  await page.getByRole("button", { name: "Schedule second visit" }).click();
  await page.locator(".seg").getByRole("button", { name: "Customer" }).click();
  await expect(page.getByTestId("field-customer")).not.toContainText("Bracket");
});

test("D05 crm and D08 assistant render and complete", async ({ page }) => {
  await page.goto("/en/demos/crm");
  await page.getByRole("button", { name: /Receive a sample enquiry/ }).click();
  await page.getByRole("button", { name: "Receive the same enquiry again" }).click();
  await expect(page.getByText("Records: 1")).toBeVisible();
  await page.getByRole("button", { name: "Noor" }).click();
  await page.getByRole("button", { name: "Tomorrow 10:00" }).click();
  await page.getByRole("button", { name: "Interested" }).click();
  await expect(page.getByTestId("demo-done")).toBeVisible();
  await page.goto("/ar/demos/assistant");
  await page.locator(".option").nth(1).click();
  await expect(page.getByTestId("asst-brief")).toContainText("0");
  await expect(page.getByTestId("demo-done")).toBeVisible();
});
