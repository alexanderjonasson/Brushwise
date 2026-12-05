import { defineConfig, devices } from "@playwright/test";
import { baseURL, testDatabaseUrl, testPort } from "./e2e/test-env";

export default defineConfig({
  testDir: "./e2e",
  globalSetup: "./e2e/global-setup.ts",
  // The tests share one database, so they run one at a time
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL,
    trace: "retain-on-failure",
    // No entrance animations, so the accessibility checks never see text
    // halfway through fading in
    contextOptions: { reducedMotion: "reduce" },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
  // A production build on its own port, connected to the test database
  webServer: {
    command: `npm run build && npm run start -- -p ${testPort}`,
    url: `${baseURL}/sign-in`,
    reuseExistingServer: !process.env.CI,
    timeout: 240_000,
    env: {
      ...process.env,
      DATABASE_URL: testDatabaseUrl,
      BETTER_AUTH_URL: baseURL,
      // The tests never call the real AI, whatever .env says
      AI_MODE: "mock",
      ANTHROPIC_API_KEY: "",
    } as Record<string, string>,
  },
});
