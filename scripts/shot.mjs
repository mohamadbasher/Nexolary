// Usage: node scripts/shot.mjs <url> <out.png> [width] [fullPage=1]
import { chromium } from "@playwright/test";
const [url, out, width = "1366", full = "1"] = process.argv.slice(2);
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: Number(width), height: 900 } });
const errors = [];
page.on("pageerror", (e) => errors.push(String(e)));
page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
const res = await page.goto(url, { waitUntil: "networkidle" });
await page.screenshot({ path: out, fullPage: full === "1" });
console.log("status", res?.status(), "errors", JSON.stringify(errors));
await browser.close();
