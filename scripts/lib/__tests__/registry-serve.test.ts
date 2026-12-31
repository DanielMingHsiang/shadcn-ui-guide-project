import { afterAll, beforeAll, describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import type { AddressInfo } from "node:net"
import { createRegistryServer } from "../../registry-serve.mjs"
import { spawn } from "node:child_process"
import { fromRoot } from "../paths"

let base = ""
let close: () => void = () => {}
beforeAll(async () => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "reg-"))
  fs.mkdirSync(path.join(root, "r"))
  fs.writeFileSync(path.join(root, "r", "button.json"), JSON.stringify({ name: "button" }))
  fs.writeFileSync(path.join(os.tmpdir(), "secret.json"), "{}")
  const server = createRegistryServer(root)
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", () => r()))
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`
  close = () => server.close()
})
afterAll(() => close())

describe("registry-serve", () => {
  it("serves JSON files under the root", async () => {
    const res = await fetch(`${base}/r/button.json`)
    expect(res.status).toBe(200)
    expect(res.headers.get("content-type")).toContain("application/json")
    expect(await res.json()).toEqual({ name: "button" })
  })
  it("returns 404 for missing files", async () => {
    expect((await fetch(`${base}/r/nope.json`)).status).toBe(404)
  })
  it("refuses path traversal", async () => {
    expect((await fetch(`${base}/..%2Fsecret.json`)).status).toBe(404)
  })
})

describe("registry-serve started through a junction/symlink (M3)", () => {
  it("still starts and prints its banner", async () => {
    const link = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "reg-link-")), "ref")
    fs.symlinkSync(fromRoot(), link, "junction")
    try {
      const child = spawn(process.execPath, [path.join(link, "scripts", "registry-serve.mjs"), "0"], { stdio: ["ignore", "pipe", "pipe"] })
      const out = await new Promise<string>((resolve) => {
        let buf = ""
        child.stdout.on("data", (d) => {
          buf += d
          if (buf.includes("registry")) resolve(buf)
        })
        child.on("exit", () => resolve(buf))
        setTimeout(() => resolve(buf), 5000)
      })
      child.kill()
      expect(out).toContain("shadcn reference registry")
    } finally {
      // Remove the junction itself first (never recurse through it into the repo), then its empty parent.
      fs.unlinkSync(link)
      fs.rmdirSync(path.dirname(link))
    }
  }, 15000)
})
