import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import os from "node:os"
import path from "node:path"
import { fromRoot } from "../lib/paths"

const sh = (cmd: string, args: string[], cwd: string, env: Record<string, string> = {}) =>
  execFileSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, ...env } })

async function freePort(): Promise<number> {
  return new Promise((resolve) => {
    const s = net.createServer().listen(0, "127.0.0.1", () => {
      const port = (s.address() as net.AddressInfo).port
      s.close(() => resolve(port))
    })
  })
}

/**
 * Install + build each starter from a clean copy, after adding items from the local registry.
 * The registry server runs as a separate process: execFileSync blocks this process's event loop,
 * so an in-process server could never answer the CLI's requests.
 */
export async function runStarters(items = ["dialog", "sidebar", "login-03", "sidebar-07"]): Promise<void> {
  const port = await freePort()
  const server = spawn(process.execPath, [fromRoot("scripts", "registry-serve.mjs"), String(port)], { stdio: ["ignore", "pipe", "inherit"] })
  await new Promise<void>((resolve, reject) => {
    server.stdout!.once("data", () => resolve())
    server.once("exit", (code) => reject(new Error(`registry-serve exited with ${code}`)))
  })
  const base = `http://127.0.0.1:${port}`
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
    server.kill()
  }
}
