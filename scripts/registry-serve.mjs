#!/usr/bin/env node
// Zero-dependency static server for the local offline shadcn registry (works with Node only).
//
//   node <REF_ROOT>/scripts/registry-serve.mjs [port]        # default 4319, serves <REF_ROOT>/public
//
// Then, in the target project:
//   REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dialog.json
//   (PowerShell: $env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add http://127.0.0.1:4319/r/dialog.json)
//
// REGISTRY_URL makes the CLI fetch colors/<baseColor>.json from here instead of ui.shadcn.com.
import fs from "node:fs"
import http from "node:http"
import path from "node:path"
import { fileURLToPath } from "node:url"

export const DEFAULT_PORT = 4319

export function createRegistryServer(root) {
  const base = path.resolve(root)
  return http.createServer((req, res) => {
    let pathname
    try {
      pathname = decodeURIComponent(new URL(req.url ?? "/", "http://localhost").pathname)
    } catch {
      res.writeHead(400).end()
      return
    }
    const file = path.resolve(base, "." + pathname)
    if (!file.startsWith(base + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
      res.writeHead(404, { "content-type": "text/plain" }).end("not found")
      return
    }
    res.writeHead(200, { "content-type": file.endsWith(".json") ? "application/json" : "application/octet-stream" })
    fs.createReadStream(file).pipe(res)
  })
}

// Compare real paths: started through a symlink/junction, argv[1] and import.meta.url can differ.
const real = (p) => {
  try {
    return fs.realpathSync(p)
  } catch {
    return path.resolve(p)
  }
}
const isMain = !!process.argv[1] && real(process.argv[1]) === real(fileURLToPath(import.meta.url))
if (isMain) {
  const port = Number(process.argv[2] ?? DEFAULT_PORT)
  const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "public")
  createRegistryServer(root).listen(port, "127.0.0.1", () => {
    console.log(`shadcn reference registry: http://127.0.0.1:${port}/r/<item>.json  (root: ${root})`)
    console.log(`REGISTRY_URL=http://127.0.0.1:${port}/r npx shadcn add http://127.0.0.1:${port}/r/<item>.json`)
  })
}
