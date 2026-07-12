import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  reporter: "list",
  use: { baseURL: "http://127.0.0.1:3000", trace: "on-first-retry" },
  webServer: {
    command: "node scripts/with-env.mjs .env.test.example pnpm demo:reset && node scripts/with-env.mjs .env.test.example pnpm dev --hostname 127.0.0.1",
    url: "http://127.0.0.1:3000/dashboard",
    reuseExistingServer: false,
    timeout: 120000,
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
