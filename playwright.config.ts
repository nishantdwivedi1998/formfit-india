import { defineConfig, devices } from "@playwright/test";

// BASE_URL lets the same tests run against the deployed site.
const baseURL = process.env.BASE_URL ?? "http://localhost:4173/formfit-india/";
const executablePath = process.env.CHROME_PATH || undefined;

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  fullyParallel: true,
  workers: 2,
  reporter: [["list"]],
  use: {
    baseURL,
    acceptDownloads: true,
    launchOptions: { executablePath },
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"], launchOptions: { executablePath } }, testIgnore: /mobile\.spec\.ts/ },
    {
      name: "mobile",
      use: { ...devices["Pixel 7"], viewport: { width: 412, height: 915 }, launchOptions: { executablePath } },
      testMatch: /mobile\.spec\.ts/,
    },
  ],
  webServer: process.env.BASE_URL ? undefined : { command: "node scripts/serve-out.mjs", url: baseURL, reuseExistingServer: true },
});
