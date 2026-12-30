import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "scripts/verify/e2e",
  timeout: 60_000,
  workers: 4,
  use: { baseURL: "http://localhost:3210" },
  webServer: { command: "npx next start -p 3210", url: "http://localhost:3210", reuseExistingServer: false, timeout: 120_000 },
})
