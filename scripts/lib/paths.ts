import fs from "node:fs"
import path from "node:path"
import { cmp } from "./sort"

let cachedRoot: string | null = null

export function repoRoot(): string {
  if (cachedRoot) return cachedRoot
  let dir = import.meta.dirname
  while (!fs.existsSync(path.join(dir, "package.json")) || !fs.existsSync(path.join(dir, "components.json"))) {
    const parent = path.dirname(dir)
    if (parent === dir) throw new Error("repo root not found")
    dir = parent
  }
  cachedRoot = dir
  return dir
}

export function toPosix(p: string): string {
  return p.replace(/\\/g, "/")
}

export function rel(abs: string): string {
  return toPosix(path.relative(repoRoot(), abs))
}

export function fromRoot(...segments: string[]): string {
  return path.join(repoRoot(), ...segments)
}

export function readText(p: string): string {
  return fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n")
}

export function writeText(p: string, content: string): void {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  const normalized = content.replace(/\r\n/g, "\n").replace(/\n*$/, "\n")
  fs.writeFileSync(p, normalized, "utf8")
}

export function listFiles(dir: string, filter: (f: string) => boolean = () => true): string[] {
  if (!fs.existsSync(dir)) return []
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...listFiles(full, filter))
    else if (filter(full)) out.push(full)
  }
  return out.sort(cmp)
}
