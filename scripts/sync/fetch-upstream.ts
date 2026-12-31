import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { SPARSE_PATHS, UPSTREAM_REPO } from "./config"
import { pruneDirs } from "../lib/tempdir"

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim()
}

export function fetchUpstream(opts: { commit?: string } = {}): { dir: string; commit: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-upstream-"))
  git(dir, ["init", "-q"])
  git(dir, ["remote", "add", "origin", UPSTREAM_REPO])
  git(dir, ["config", "core.sparseCheckout", "true"])
  git(dir, ["sparse-checkout", "set", "--no-cone", ...SPARSE_PATHS.map((p) => `/${p}/`), "/LICENSE.md", "/apps/v4/package.json"])
  const ref = opts.commit ?? "main"
  git(dir, ["fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", ref])
  git(dir, ["checkout", "-q", "FETCH_HEAD"])
  const commit = git(dir, ["rev-parse", "HEAD"])
  // Keep only the newest clone (older ones are left by previous syncs).
  pruneDirs(os.tmpdir(), "shadcn-upstream-", dir)
  for (const p of SPARSE_PATHS) {
    if (!fs.existsSync(path.join(dir, p))) {
      throw new Error(`Upstream path missing at ${commit}: ${p}. Update scripts/sync/config.ts.`)
    }
  }
  return { dir, commit }
}

/** Make extra upstream paths available. Regular (non-sparse) clones already contain them: no-op. */
export function addSparsePaths(dir: string, paths: string[]): void {
  if (!paths.length) return
  let sparse = ""
  try {
    sparse = git(dir, ["config", "--get", "core.sparseCheckout"])
  } catch {
    sparse = ""
  }
  if (sparse !== "true") return
  execFileSync("git", ["sparse-checkout", "add", ...paths], { cwd: dir, stdio: "inherit" })
}
