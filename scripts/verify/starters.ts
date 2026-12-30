import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import type { AddressInfo } from "node:net"
import { fromRoot } from "../lib/paths"
import { createRegistryServer } from "../registry-serve.mjs"

const sh = (cmd: string, args: string[], cwd: string, env: Record<string, string> = {}) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, ...env } })

/** Install + build each starter from a clean copy, after adding items from the local registry server. */
export async function runStarters(items = ["dialog", "sidebar"]): Promise<void> {
  const server = createRegistryServer(fromRoot("public"))
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()))
  const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  try {
    for (const s of ["starter-next", "starter-vite"]) {
      const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "starter-")), s)
      fs.cpSync(fromRoot("templates", s), dir, { recursive: true })
      sh("npm", ["install"], dir)
      const urls = items.filter((i) => fs.existsSync(fromRoot("public", "r", `${i}.json`))).map((i) => `${base}/r/${i}.json`)
      if (urls.length) sh("npx", ["shadcn", "add", ...urls, "-y"], dir, { REGISTRY_URL: `${base}/r` })
      sh("npm", ["run", "build"], dir, { NEXT_TELEMETRY_DISABLED: "1" })
    }
  } finally {
    server.close()
  }
}
