import { defineConfig } from "vitest/config"
import path from "node:path"

export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
  test: {
    include: ["scripts/**/__tests__/**/*.test.ts"],
    environment: "node",
    globalSetup: ["scripts/lib/vitest-global-setup.ts"],
  },
})
