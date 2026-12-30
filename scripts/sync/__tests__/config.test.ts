import { describe, expect, it } from "vitest"
import { DOC_SECTIONS, EXCLUDED_DOCS, SPARSE_PATHS, CODE } from "../config"

describe("source map", () => {
  it("covers all doc sections from spec §3.1", () => {
    const ups = DOC_SECTIONS.map((s) => s.upstream)
    for (const u of ["components/base", "ai-elements/base", "react", "utils", "helpers", "forms", "dark-mode", "rtl", "installation", "(root)", "registry", "changelog"]) {
      expect(ups).toContain(u)
    }
  })
  it("excludes spec §3.3 files", () => {
    expect(EXCLUDED_DOCS).toEqual(expect.arrayContaining(["(root)/figma.mdx", "(root)/_v0.mdx", "(root)/legacy.mdx", "(root)/javascript.mdx", "registry/open-in-v0.mdx"]))
  })
  it("sparse paths include every code source", () => {
    // packageJson is fetched explicitly by fetchUpstream; publicDir files are added on demand (only referenced assets).
    for (const [k, p] of Object.entries(CODE)) if (k !== "packageJson" && k !== "publicDir") expect(SPARSE_PATHS.some((s) => p.startsWith(s))).toBe(true)
  })
})
