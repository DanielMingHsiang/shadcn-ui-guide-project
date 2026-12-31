import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { pruneDirs, withTempDir } from "../tempdir"

describe("withTempDir (M1)", () => {
  it("removes the directory after success", async () => {
    let seen = ""
    await withTempDir("wtd-", async (dir) => {
      seen = dir
      fs.writeFileSync(path.join(dir, "f"), "x")
    })
    expect(fs.existsSync(seen)).toBe(false)
  })
  it("removes the directory even when the callback throws", async () => {
    let seen = ""
    await expect(withTempDir("wtd-", async (dir) => { seen = dir; throw new Error("boom") })).rejects.toThrow("boom")
    expect(fs.existsSync(seen)).toBe(false)
  })
})

describe("pruneDirs (M1)", () => {
  it("removes sibling dirs with the prefix except the one to keep", () => {
    const parent = fs.mkdtempSync(path.join(os.tmpdir(), "prune-"))
    for (const n of ["shadcn-upstream-a", "shadcn-upstream-b", "other-c"]) fs.mkdirSync(path.join(parent, n))
    pruneDirs(parent, "shadcn-upstream-", path.join(parent, "shadcn-upstream-b"))
    expect(fs.readdirSync(parent).sort()).toEqual(["other-c", "shadcn-upstream-b"])
    fs.rmSync(parent, { recursive: true, force: true })
  })
})
