import { execFileSync, spawn } from "node:child_process"
import fs from "node:fs"
import net from "node:net"
import path from "node:path"
import { fromRoot } from "../lib/paths"
import { withTempDir } from "../lib/tempdir"

// stdin is NOT a TTY (empty pipe): the shadcn CLI then runs non-interactively, like an agent's shell.
// With a TTY it stops at "file already exists. Would you like to overwrite? (y/N)" and verify hangs.
const sh = (cmd: string, args: string[], cwd: string, env: Record<string, string> = {}) =>
  execFileSync(cmd, args, { cwd, input: "", stdio: ["pipe", "inherit", "inherit"], shell: process.platform === "win32", env: { ...process.env, ...env } })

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
      await withTempDir("starter-", async (tmp) => {
      const dir = path.join(tmp, s)
      fs.cpSync(fromRoot("templates", s), dir, { recursive: true })
      sh("npm", ["install"], dir)
      const urls = items.filter((i) => fs.existsSync(fromRoot("public", "r", `${i}.json`))).map((i) => `${base}/r/${i}.json`)
      // A customized ui file in the target must survive `shadcn add` (spec §6.5 rule 2).
      const buttonFile = ["components/ui/button.tsx", "src/components/ui/button.tsx"].map((p) => path.join(dir, p)).find((p) => fs.existsSync(p))!
      const customized = fs.readFileSync(buttonFile, "utf8") + "\n// customized in target project\n"
      fs.writeFileSync(buttonFile, customized)
      // Network blocked except the local registry: proves the install is offline.
      const offline = { REGISTRY_URL: `${base}/r`, HTTPS_PROXY: "http://127.0.0.1:9", HTTP_PROXY: "http://127.0.0.1:9", https_proxy: "http://127.0.0.1:9", http_proxy: "http://127.0.0.1:9", NO_PROXY: "127.0.0.1,localhost", no_proxy: "127.0.0.1,localhost" }
      if (urls.length) sh("npx", ["shadcn", "add", ...urls, "-y"], dir, offline)
      if (fs.readFileSync(buttonFile, "utf8") !== customized) throw new Error(`${s}: shadcn add overwrote the customized ${path.relative(dir, buttonFile)}`)
      sh("npm", ["run", "build"], dir, { NEXT_TELEMETRY_DISABLED: "1" })
      }) // temp copy (with its node_modules) is removed even on failure
    }
  } finally {
    server.kill()
  }
}
