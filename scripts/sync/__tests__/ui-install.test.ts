import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { parseUiItemNames } from "../ui-install"

describe("parseUiItemNames", () => {
  it("reads registry:ui names", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-"))
    const ui = path.join(dir, "apps/v4/registry/bases/base/ui")
    fs.mkdirSync(ui, { recursive: true })
    fs.writeFileSync(path.join(ui, "_registry.ts"), `export const ui = [
  { name: "button", type: "registry:ui", files: [{ path: "ui/button.tsx", type: "registry:ui" }] },
  { name: "sonner", type: "registry:ui", files: [{ path: "ui/sonner.tsx", type: "registry:ui" }] },
  { name: "form", type: "registry:ui" },
  { name: "helper", type: "registry:lib", files: [{ path: "lib/helper.ts", type: "registry:lib" }] },
]`)
    expect(parseUiItemNames(dir)).toEqual({ names: ["button", "sonner"], fileless: ["form"] })
  })
})
