import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { fromRoot, readText, repoRoot, writeText } from "./paths"

export function pinExactVersions(): boolean {
  const pj = JSON.parse(readText(fromRoot("package.json")))
  let changed = false
  for (const k of ["dependencies", "devDependencies"]) {
    for (const [n, v] of Object.entries<string>(pj[k] ?? {})) {
      if (!/^[\^~]/.test(v)) continue
      const installed = fromRoot("node_modules", n, "package.json")
      if (!fs.existsSync(installed)) continue
      pj[k][n] = JSON.parse(readText(installed)).version
      changed = true
    }
  }
  if (changed) {
    writeText(fromRoot("package.json"), JSON.stringify(pj, null, 2))
    execFileSync("npm", ["install"], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
  }
  return changed
}
