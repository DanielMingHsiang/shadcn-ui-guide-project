import { describe, expect, it } from "vitest"
import type { Item } from "../types"
import { renderExamplesMd, renderDepsMd } from "../gen-item-files"
import { renderIndexMd, renderLlmsTxt, renderDemoMap } from "../gen-indexes"
import { renderTokensMd } from "../gen-manifest"
import { staleGuides } from "../guide-stamps"

const item: Item = {
  name: "dialog", kind: "component", title: "Dialog", description: "A window overlaid.",
  docPath: "reference/components/dialog/docs.official.md",
  demos: [
    { name: "dialog-demo", section: "", path: "registry/examples/dialog-demo.tsx", referenced: true },
    { name: "dialog-close-button", section: "Custom close button", path: "registry/examples/dialog-close-button.tsx", referenced: true },
    { name: "dialog-extra", section: "", path: "registry/examples/dialog-extra.tsx", referenced: false },
  ],
  showcase: "registry/showcase/dialog-example.tsx", blocks: ["preview"],
  uiFiles: ["components/ui/dialog.tsx", "components/ui/button.tsx"], npmDeps: ["@base-ui/react", "lucide-react"], adapted: false,
}

describe("item files", () => {
  it("examples.md lists sections, unreferenced demos, showcase, blocks", () => {
    const md = renderExamplesMd(item, item.showcase, ["preview"])
    expect(md).toContain("| Custom close button | `registry/examples/dialog-close-button.tsx` |")
    expect(md).toContain("## Unreferenced demos")
    expect(md).toContain("`registry/examples/dialog-extra.tsx`")
    expect(md).toContain("`registry/showcase/dialog-example.tsx`")
    expect(md).toContain("`registry/blocks/preview/`")
  })
  it("deps.md lists files, packages, registry install", () => {
    const deps = { files: ["components/ui/dialog.tsx", "components/ui/button.tsx"], packages: ["@base-ui/react", "lucide-react"], demoPackages: [] }
    const md = renderDepsMd(item, deps, new Set(["dialog", "button"]))
    expect(md).toContain("node <REF_ROOT>/scripts/registry-serve.mjs")
    expect(md).toContain("REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dialog.json")
    expect(md).toContain("- `components/ui/dialog.tsx`")
    expect(md).toContain("- `components/ui/button.tsx`")
    expect(md).toContain("npm install @base-ui/react lucide-react")
    expect(md).not.toContain("Used only by the official demos")
    expect(md).toContain("asks before replacing a different existing file")
  })
  it("deps.md for composite items installs the ui items they need and lists demo-only packages separately", () => {
    const deps = { files: ["components/ui/table.tsx", "components/ui/button.tsx"], packages: ["@base-ui/react"], demoPackages: ["@tanstack/react-table"] }
    const md = renderDepsMd({ ...item, name: "data-table", uiFiles: deps.files }, deps, new Set(["table", "button"]))
    expect(md).toContain("npx shadcn add http://127.0.0.1:4319/r/table.json http://127.0.0.1:4319/r/button.json")
    expect(md).not.toContain("data-table.json")
    expect(md).toContain("## Used only by the official demos")
    expect(md).toContain("npm install @tanstack/react-table")
  })

})

describe("indexes", () => {
  it("INDEX.md has one line per item with token estimate", () => {
    const md = renderIndexMd([item], { "reference/components/dialog/AI-GUIDE.md": 1200 })
    expect(md).toContain("| [dialog](components/dialog/) | component | A window overlaid. | ~1200 |")
  })
  it("llms.txt follows the llms.txt shape", () => {
    const txt = renderLlmsTxt([item], [{ path: "reference/guides/forms/react-hook-form.official.md", title: "React Hook Form" }])
    expect(txt.startsWith("# shadcn/ui Base UI reference\n\n> ")).toBe(true)
    expect(txt).toContain("- [Dialog](components/dialog/AI-GUIDE.md): A window overlaid.")
  })
  it("demo map uses posix import paths without extension", () => {
    const ts = renderDemoMap(["registry/examples/dialog-demo.tsx"])
    expect(ts).toContain(`"registry/examples/dialog-demo.tsx": () => import("@/registry/examples/dialog-demo"),`)
  })
})

describe("tokens", () => {
  it("lists css variables with users", () => {
    const css = `:root {\n  --primary: oklch(0.2 0 0);\n  --radius: 0.625rem;\n}\n.dark {\n  --primary: oklch(0.9 0 0);\n}`
    const md = renderTokensMd(css, { "components/ui/button.tsx": `className="bg-primary text-primary-foreground"` })
    expect(md).toContain("| `--primary` | `oklch(0.2 0 0)` | `oklch(0.9 0 0)` | button |")
    expect(md).toContain("| `--radius` | `0.625rem` |  |  |")
  })
})

describe("stale guides", () => {
  it("flags only changed inputs", () => {
    const stamps = { dialog: { "a.md": "1", "b.tsx": "2" } }
    expect(staleGuides(stamps, { "a.md": "1", "b.tsx": "3" })).toEqual([{ item: "dialog", changedInputs: ["b.tsx"] }])
    expect(staleGuides(stamps, { "a.md": "1", "b.tsx": "2" })).toEqual([])
  })
})
