import { test, expect } from "@playwright/test"
import fs from "node:fs"

const OVERLAYS: { route: string; trigger: string; demo?: string }[] = [
  { route: "/components/dialog", trigger: "button" },
  { route: "/components/alert-dialog", trigger: "button" },
  { route: "/components/sheet", trigger: "button" },
  { route: "/components/drawer", trigger: "button" },
  { route: "/components/popover", trigger: "button" },
  { route: "/components/hover-card", trigger: "a, button" },
  { route: "/components/tooltip", trigger: "button" },
  { route: "/components/dropdown-menu", trigger: "button" },
  { route: "/components/context-menu", trigger: "[data-slot=context-menu-trigger]" },
  { route: "/components/menubar", trigger: "[data-slot=menubar-trigger]" },
  { route: "/components/select", trigger: "[data-slot=select-trigger]" },
  { route: "/components/combobox", trigger: "input, button" },
  { route: "/components/command", trigger: "button", demo: "command-basic.tsx" },
]

const known = new Set<string>(JSON.parse(fs.readFileSync("app/_generated/routes.json", "utf8")).components.map((n: string) => `/components/${n}`))

for (const o of OVERLAYS.filter((x) => known.has(x.route))) {
  test(`overlay opens and closes: ${o.route}`, async ({ page }) => {
    await page.goto(o.route)
    await expect(page.locator("[data-demo-loading]")).toHaveCount(0, { timeout: 30_000 })
    // Default: the page's first demo; `demo` picks a specific one (e.g. Command renders inline first).
    const demo = o.demo ? page.locator(`[data-demo$="${o.demo}"]`).first() : page.locator("[data-demo]").first()
    const trigger = demo.locator(o.trigger).first()
    // Portal-rendered overlay content only: never inside a demo container (inline Command lists)
    // and never in-page slots such as tabs-content.
    const popup = page.locator([
      "[role=dialog]", "[role=alertdialog]", "[role=menu]", "[role=listbox]", "[role=tooltip]",
      "[data-slot=popover-content]", "[data-slot=hover-card-content]", "[data-slot=tooltip-content]",
      "[data-slot=drawer-content]", "[data-slot=sheet-content]", "[data-slot=select-content]",
      "[data-slot=dropdown-menu-content]", "[data-slot=context-menu-content]", "[data-slot=menubar-content]",
      "[data-slot=combobox-content]",
    ].map((sel) => `${sel}:not([data-demo] *)`).join(", ")).first()
    await expect(popup).toBeHidden()
    if (o.trigger.startsWith("keyboard:")) {
      await demo.click({ position: { x: 4, y: 4 } }) // focus the page inside the demo before the shortcut
      await page.keyboard.press(o.trigger.slice("keyboard:".length))
    }
    else if (o.route.endsWith("context-menu")) await trigger.click({ button: "right" })
    else if (o.route.endsWith("hover-card") || o.route.endsWith("tooltip")) await trigger.hover()
    else await trigger.click()
    await expect(popup).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(popup).toBeHidden()
  })
}
