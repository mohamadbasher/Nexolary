import { expect, test } from "@playwright/test";
import { DEMOS_VISIBLE } from "../../lib/features";

/** Language review fixes that only show up in the running site. */

test("form error summary uses the singular for one missing field (he, ar, en)", async ({ page }) => {
  const cases = [
    { locale: "he", text: "נא לבדוק את השדה הבא:" },
    { locale: "ar", text: "يرجى مراجعة الحقل التالي:" },
    { locale: "en", text: "Please check the following field:" },
  ];
  for (const c of cases) {
    await page.goto(`/${c.locale}/contact`);
    await page.fill("#f-name", "Test (fictional)");
    await page.selectOption("#f-market", "IL");
    await page.locator('input[name="channel"][value="email"]').check();
    await page.locator("[data-testid=enquiry-form] button[type=submit]").click();
    await expect(page.locator(".err-summary strong")).toHaveText(c.text);
  }
});

test("the spam trap field is out of the tab order and the accessibility tree", async ({ page }) => {
  await page.goto("/en/contact");
  const trap = page.locator(".hp");
  await expect(trap).toHaveAttribute("inert", "");
  await expect(trap).toHaveAttribute("aria-hidden", "true");
});

test("shop: the last item reads as singular before reserving and after cancelling", async ({ page }) => {
  test.skip(!DEMOS_VISIBLE, "The demos are hidden (lib/features.ts).");
  await page.goto("/he/demos/shop");
  const green = page.locator(".option").first();
  await expect(green).toContainText("נותרה יחידה אחת");
  await expect(page.locator(".option").nth(1)).toContainText("נותרו 4 יחידות");
  await green.click();
  await page.locator(".seg button").first().click();
  await page.getByRole("button", { name: "שריינו לאיסוף" }).click();
  await expect(green).toContainText("אזל מהמלאי");
  await page.getByRole("button", { name: "בטלו הזמנה" }).click();
  await expect(green).toContainText("נותרה יחידה אחת");
});

test("wholesale staff view: one order is singular", async ({ page }) => {
  test.skip(!DEMOS_VISIBLE, "The demos are hidden (lib/features.ts).");
  await page.goto("/he/demos/b2b");
  await page.getByRole("button", { name: "הזמנה חוזרת" }).first().click();
  await page.getByRole("button", { name: "בדקו זמינות" }).first().click();
  await page.getByRole("button", { name: "אשרו 6" }).click();
  await page.getByRole("button", { name: "שלחו לבדיקת הצוות" }).click();
  await page.getByRole("button", { name: "תצוגת צוות" }).click();
  await expect(page.getByText("הזמנה אחת בחשבון הזה ממתינה לבדיקה")).toBeVisible();
});

test("booking: the time slots have their own label", async ({ page }) => {
  test.skip(!DEMOS_VISIBLE, "The demos are hidden (lib/features.ts).");
  await page.goto("/en/demos/booking");
  const times = page.getByRole("group", { name: "Appointment time" });
  await expect(times.getByRole("button", { name: "10:00", exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: "Day" }).getByRole("button", { name: "10:00", exact: true })).toHaveCount(0);
});

test("assistant: Arabic list commas and readable source names that link to the page", async ({ page }) => {
  test.skip(!DEMOS_VISIBLE, "The demos are hidden (lib/features.ts).");
  await page.goto("/ar/demos/assistant");
  await page.locator(".option").first().click();
  const brief = page.getByTestId("asst-brief");
  await expect(brief).toContainText("عدد الفرق، الأداة الحالية، موعد البدء");
  await expect(brief).not.toContainText("services/");
  const link = brief.getByRole("link", { name: /ما الذي نسلّمه/ });
  await expect(link).toHaveAttribute("href", "/ar/services/field-service#deliverables");
});
