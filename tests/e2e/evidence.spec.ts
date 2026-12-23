import { test } from "@playwright/test";
import { DEMOS_VISIBLE } from "../../lib/features";

/** Screenshots for docs/evidence at the brief's widths. */
const widths = [360, 768, 1366];
for (const loc of ["ar", "he", "en"]) {
  for (const w of widths) {
    test(`evidence ${loc} home ${w}`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      await page.goto(`/${loc}`);
      await page.screenshot({ path: `docs/evidence/home-${loc}-${w}.png`, fullPage: false });
    });
  }
}
for (const p of [...(DEMOS_VISIBLE ? ["demos/b2b"] : []), "contact", "services/erp", "industries/contractors"]) {
  test(`evidence ar ${p}`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(`/ar/${p}`);
    await page.screenshot({ path: `docs/evidence/ar-${p.replace("/", "-")}-390.png`, fullPage: false });
  });
}
