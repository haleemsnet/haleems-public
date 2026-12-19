import { defineConfig } from "@playwright/test";
export default defineConfig({
  testDir: "tests",testMatch:"**/*.spec.ts",
  timeout: 60000,
  workers: 1,
  use: {
    baseURL: process.env.TEST_URL || "http://127.0.0.1:4173",
    channel: "chrome",
    ignoreHTTPSErrors: true,
    launchOptions: { args: ["--enable-unsafe-swiftshader"] },
  },
  webServer: process.env.TEST_URL
    ? undefined
    : { command: "npm run preview", url: "http://127.0.0.1:4173", reuseExistingServer: true },
});
