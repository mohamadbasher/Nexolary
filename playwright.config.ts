import { defineConfig, devices } from "@playwright/test";

const PORT = Number(process.env.E2E_PORT || 3400);
/** Set PLAYWRIGHT_BASE_URL to run against a Preview deployment instead of the local server. */
const REMOTE = process.env.PLAYWRIGHT_BASE_URL;
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 90_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  reporter: [["list"]],
  use: { baseURL: REMOTE || `http://localhost:${PORT}`, trace: "off" },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  webServer: REMOTE ? undefined : { command: `npx next dev -p ${PORT}`, url: `http://localhost:${PORT}/he`, reuseExistingServer: true, timeout: 180_000 },
});
