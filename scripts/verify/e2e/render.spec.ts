import { test, expect } from "@playwright/test"
import fs from "node:fs"

const routes = JSON.parse(fs.readFileSync("app/_generated/routes.json", "utf8"))
const allow: { pattern: string; reason: string }[] = JSON.parse(fs.readFileSync("scripts/verify/console-allowlist.json", "utf8"))
const urls = [
  "/",
  ...routes.components.map((n: string) => `/components/${n}`),
  ...routes.aiElements.map((n: string) => `/ai-elements/${n}`),
  ...routes.blocks.map((n: string) => `/blocks/${n}`),
  ...routes.charts.map((n: string) => `/charts/${n}`),
  ...routes.guides.map((g: string) => `/guides/${g}`),
]

for (const url of urls) {
  test(`renders ${url}`, async ({ page }) => {
    const errors: string[] = []
    page.on("console", (m) => { if (m.type() === "error" && !allow.some((a) => m.text().includes(a.pattern))) errors.push(m.text()) })
    page.on("pageerror", (e) => errors.push(e.message))
    const res = await page.goto(url, { waitUntil: "networkidle" })
    expect(res?.status()).toBe(200)
    await expect(page.locator("[data-demo-loading]")).toHaveCount(0, { timeout: 30_000 })
    await expect(page.locator("[data-demo-error]")).toHaveCount(0)
    for (const demo of await page.locator("[data-demo]").all()) {
      expect(await demo.evaluate((el) => el.childElementCount > 0 || (el.textContent ?? "").trim().length > 0)).toBe(true)
    }
    if (process.env.VERIFY_SCREENSHOTS) await page.screenshot({ path: `.verify/${url.replace(/\W+/g, "_") || "home"}.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}
