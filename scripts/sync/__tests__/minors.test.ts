import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { parseBlockRegistry } from "../import-code"
import { isGeneratedReferenceFile } from "../generated-paths"

describe("parseBlockRegistry (M4)", () => {
  it("does not borrow the next block's registryDependencies when one block has none", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "blk-"))
    const reg = path.join(dir, "apps/v4/registry/bases/base/blocks")
    fs.mkdirSync(reg, { recursive: true })
    fs.writeFileSync(path.join(reg, "_registry.ts"), `export const blocks = [
  { name: "plain", title: "Plain", type: "registry:block", files: [{ path: "blocks/plain/page.tsx" }] },
  { name: "login-01", title: "Login", type: "registry:block", registryDependencies: ["button", "card"], files: [] },
]`)
    expect(parseBlockRegistry(dir)).toEqual([
      { name: "plain", registryDependencies: [] },
      { name: "login-01", registryDependencies: ["button", "card"] },
    ])
    fs.rmSync(dir, { recursive: true, force: true })
  })
})

describe("isGeneratedReferenceFile (M5)", () => {
  it("matches only the generated file names, by exact basename", () => {
    for (const p of ["reference/components/dialog/api.md", "reference/components/dialog/examples.md", "reference/components/dialog/deps.md", "reference/components/dialog/docs.official.md", "reference/guides/forms/react-hook-form.official.md"]) {
      expect(isGeneratedReferenceFile(p)).toBe(true)
    }
    for (const p of ["reference/components/dialog/AI-GUIDE.md", "reference/components/x/rhf-examples.md", "reference/notes/my-api.md", "reference/components/x/snippets/deps.tsx"]) {
      expect(isGeneratedReferenceFile(p)).toBe(false)
    }
  })
  it("accepts Windows separators", () => {
    expect(isGeneratedReferenceFile("reference\\components\\dialog\\api.md")).toBe(true)
  })
})

import { recoverComponentsJson, withRtlComponentsJson } from "../ui-install"

describe("RTL components.json switch survives interruption (M2)", () => {
  const setup = () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rtlcfg-"))
    const original = JSON.stringify({ style: "base-nova", rtl: false, aliases: { ui: "@/components/ui" } }, null, 2) + "\n"
    fs.writeFileSync(path.join(dir, "components.json"), original)
    return { dir, original }
  }
  it("restores the original after the callback, even when it throws", () => {
    const { dir, original } = setup()
    expect(() => withRtlComponentsJson(dir, () => { throw new Error("boom") })).toThrow("boom")
    expect(fs.readFileSync(path.join(dir, "components.json"), "utf8")).toBe(original)
    expect(fs.existsSync(path.join(dir, "components.json.sync-backup"))).toBe(false)
  })
  it("a later run restores the backup left by a killed process", () => {
    const { dir, original } = setup()
    // Simulate a hard kill in the middle: backup present, components.json switched.
    fs.writeFileSync(path.join(dir, "components.json.sync-backup"), original)
    fs.writeFileSync(path.join(dir, "components.json"), JSON.stringify({ rtl: true }))
    expect(recoverComponentsJson(dir)).toBe(true)
    expect(fs.readFileSync(path.join(dir, "components.json"), "utf8")).toBe(original)
    expect(fs.existsSync(path.join(dir, "components.json.sync-backup"))).toBe(false)
  })
})

import { renderVersionsMd } from "../gen-manifest"

describe("VERSIONS.md lists the starters' own pinned versions (M6)", () => {
  it("adds one column per starter next to the reference site", () => {
    const md = renderVersionsMd(
      { next: "16.5.3", typescript: "5.9.3" },
      { "starter-next": { next: "16.5.3", typescript: "5.9.3" }, "starter-vite": { vite: "8.4.6", typescript: "6.0.3" } }
    )
    expect(md).toContain("| Package | Reference site | starter-next | starter-vite |")
    expect(md).toContain("| typescript | 5.9.3 | 5.9.3 | 6.0.3 |")
    expect(md).toContain("| vite |  |  | 8.4.6 |")
  })
})

import { cssImportedPackages, unusedDependencies } from "../deps-scan"

describe("possibly unused dependencies (M8)", () => {
  it("lists runtime dependencies no code or CSS imports", () => {
    expect(unusedDependencies({ react: "1", zod: "3", "tw-animate-css": "1", "old-lib": "1" }, new Set(["react", "zod", "tw-animate-css"]))).toEqual(["old-lib"])
  })
  it("never flags framework peers that are not imported directly (react-dom)", () => {
    expect(unusedDependencies({ react: "1", "react-dom": "1" }, new Set(["react"]))).toEqual([])
  })
  it("reads packages from CSS @import lines", () => {
    expect(cssImportedPackages(`@import "tailwindcss";\n@import "tw-animate-css";\n@import "shadcn/tailwind.css";\n@import "./local.css";`)).toEqual(["shadcn", "tailwindcss", "tw-animate-css"])
  })
})
