import { describe, expect, it } from "vitest"
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { addSparsePaths } from "../fetch-upstream"

const git = (cwd: string, ...args: string[]) => execFileSync("git", args, { cwd, stdio: "pipe" })

function repo(sparse: boolean) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "up-"))
  git(dir, "init", "-q")
  fs.mkdirSync(path.join(dir, "apps", "v4", "public"), { recursive: true })
  fs.writeFileSync(path.join(dir, "apps", "v4", "public", "a.png"), "x")
  fs.writeFileSync(path.join(dir, "README.md"), "x")
  git(dir, "add", "-A")
  git(dir, "-c", "user.email=t@t", "-c", "user.name=t", "commit", "-qm", "init")
  if (sparse) git(dir, "sparse-checkout", "set", "--no-cone", "/README.md")
  return dir
}

describe("addSparsePaths", () => {
  it("is a no-op on a regular (non-sparse) clone instead of failing", () => {
    const dir = repo(false)
    expect(() => addSparsePaths(dir, ["/apps/v4/public/a.png"])).not.toThrow()
    expect(fs.existsSync(path.join(dir, "apps/v4/public/a.png"))).toBe(true)
  })
  it("adds paths to a sparse clone", () => {
    const dir = repo(true)
    expect(fs.existsSync(path.join(dir, "apps/v4/public/a.png"))).toBe(false)
    addSparsePaths(dir, ["/apps/v4/public/a.png"])
    expect(fs.existsSync(path.join(dir, "apps/v4/public/a.png"))).toBe(true)
  })
})
