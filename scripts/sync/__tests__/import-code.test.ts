import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { importCode } from "../import-code"

const FIX = path.join(import.meta.dirname, "fixtures", "upstream")

function run() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "imp-"))
  return { out, res: importCode(FIX, out) }
}
const read = (out: string, p: string) => fs.readFileSync(path.join(out, p), "utf8")

describe("importCode", () => {
  it("imports examples with rewritten imports", () => {
    const { out, res } = run()
    expect(read(out, "registry/examples/button-outline.tsx")).toContain(`"@/components/ui/button"`)
    expect(res.demoNames).toEqual(["avatar-demo", "button-outline", "form-next-demo", "form-rhf-demo"])
  })
  it("imports form demos as adapted examples", () => {
    const { out } = run()
    expect(read(out, "registry/examples/form-rhf-demo.tsx").startsWith("// Adapted from new-york-v4 (Radix) example; not an upstream Base UI file.")).toBe(true)
  })
  it("quarantines blocks with site-only imports", () => {
    const { out, res } = run()
    expect(fs.existsSync(path.join(out, "registry/blocks/preview"))).toBe(false)
    expect(res.blockNames).toEqual(["login-01"])
    expect(res.quarantined.map((q) => q.file)).toContain("registry/blocks/preview/index.tsx")
  })
  it("applies the only filter", () => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "imp-"))
    const res = importCode(FIX, outDir, { only: ["button"] })
    expect(res.demoNames).toEqual(["button-outline"])
    expect(res.showcaseNames).toEqual(["button-example"])
    expect(res.blockNames).toEqual([])
    expect(res.chartNames).toEqual([])
  })
  it("rewrites showcase icons and copies the Example support file", () => {
    const { out } = run()
    const s = read(out, "registry/showcase/button-example.tsx")
    expect(s).toContain("<PlusIcon />")
    expect(s).toContain(`"@/registry/_support/components/example"`)
    expect(fs.existsSync(path.join(out, "registry/_support/components/example.tsx"))).toBe(true)
  })
  it("copies support files transitively", () => {
    const { out } = run()
    expect(read(out, "registry/_support/components/markdown.tsx")).toContain(`"@/registry/_support/lib/markdown-helper"`)
    expect(fs.existsSync(path.join(out, "registry/_support/lib/markdown-helper.ts"))).toBe(true)
  })
  it("reports and quarantines unresolved site-internal import", () => {
    const { out, res } = run()
    expect(res.unresolvedImports).toContainEqual({ file: "registry/examples/chat-mini.tsx", specifier: "@/components/does-not-exist" })
    expect(fs.existsSync(path.join(out, "registry/examples/chat-mini.tsx"))).toBe(false)
    expect(res.quarantined).toContainEqual({ file: "registry/examples/chat-mini.tsx", reason: "unresolved import @/components/does-not-exist" })
  })
  it("imports blocks and charts with adapted header", () => {
    const { out, res } = run()
    expect(res.blockNames).toEqual(["login-01"])
    expect(read(out, "registry/charts/chart-bar-default.tsx").startsWith("// Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.")).toBe(true)
    expect(res.rewrites).toContainEqual({ file: "registry/charts/chart-bar-default.tsx", note: "adapted from new-york-v4" })
  })
  it("emits posix paths", () => {
    const { res } = run()
    expect(res.files.every((f) => !f.includes("\\"))).toBe(true)
  })
  it("copies relative .ts siblings of form demos and keeps them out of demoNames", () => {
    const { out, res } = run()
    expect(fs.existsSync(path.join(out, "registry/examples/form-next-demo-schema.ts"))).toBe(true)
    expect(res.demoNames).not.toContain("form-next-demo-schema")
  })
  it("points remote images at local placeholders and reports it", () => {
    const { out, res } = run()
    expect(read(out, "registry/examples/avatar-demo.tsx")).toContain(`src="/placeholders/avatar.svg"`)
    expect(res.rewrites).toContainEqual({ file: "registry/examples/avatar-demo.tsx", note: "1 remote image(s) → local placeholder" })
  })
})
