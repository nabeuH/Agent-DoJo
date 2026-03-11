import os from "os";
import path from "path";
import { defineConfig, devices } from "@playwright/test";

const E2E_PORT = 3100;
const E2E_DB_PATH = path.join(os.tmpdir(), `agents-dashboard-e2e-${Date.now()}.db`);

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "html",
  use: {
    baseURL: `http://localhost:${E2E_PORT}`,
    trace: "on-first-retry",
    screenshot: "only-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: "npm run dev",
    env: {
      ...process.env,
      PORT: String(E2E_PORT),
      DASHBOARD_DB_PATH: E2E_DB_PATH,
      DISABLE_CODEX_WATCHER: "1",
      DISABLE_LESSON_SYNC: "1",
    },
    url: `http://localhost:${E2E_PORT}/dashboard`,
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
