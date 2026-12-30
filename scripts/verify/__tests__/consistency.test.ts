import { describe, expect, it } from "vitest"
import { checkGuide } from "../consistency"

const full = ["1. When to use", "2. Anatomy", "3. Patterns", "4. Styling & customization", "5. Extending", "6. Accessibility", "7. Pitfalls", "8. Offline integration checklist"].map((t) => `## ${t}\n\ntext\n`).join("\n")

describe("checkGuide", () => {
  it("passes a complete full guide", () => {
    expect(checkGuide(full, "full", new Set())).toEqual([])
  })
  it("reports missing sections", () => {
    expect(checkGuide("## 1. When to use\n", "short", new Set())).toEqual(["missing section: 4. Styling & customization", "missing section: 7. Pitfalls", "missing section: 8. Offline integration checklist"])
  })
  it("reports props not in api.md", () => {
    const md = full + "\nUse `variant=\"outline\"` and `sizee=\"sm\"`."
    expect(checkGuide(md, "full", new Set(["variant", "size"]))).toEqual(["unknown prop: sizee"])
  })
  it("ignores env assignments such as REGISTRY_URL= in inline code", () => {
    expect(checkGuide(full + "\nRun `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add …`.", "full", new Set(["variant"]))).toEqual([])
  })
})
