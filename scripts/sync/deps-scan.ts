import { execFileSync } from "node:child_process"
import { builtinModules } from "node:module"
import { readText, repoRoot } from "../lib/paths"
import { cmp } from "../lib/sort"

// Statement-level only, so JSX like <Input id="time-from" /> is never read as an import.
const SPECS = [
  /^\s*(?:import|export)\b[^"';]*?\bfrom\s*["']([^"'\n]+)["']/gm,
  /^\s*import\s*["']([^"'\n]+)["']/gm,
  /\bimport\s*\(\s*["']([^"'\n]+)["']\s*\)/g,
]
const NPM_NAME = /^(@[a-z0-9-~][\w.~-]*\/)?[a-z0-9-~][\w.~-]*$/
const BUILTIN = new Set(builtinModules)

function pkgName(spec: string): string | null {
  if (spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("node:") || spec.startsWith("/")) return null
  const parts = spec.split("/")
  const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
  return BUILTIN.has(name) || !NPM_NAME.test(name) ? null : name
}

export function importSpecifiers(text: string): string[] {
  return SPECS.flatMap((re) => [...text.matchAll(re)].map((m) => m[1]))
}

export function scanPackages(files: string[]): string[] {
  const out = new Set<string>()
  for (const f of files) {
    for (const spec of importSpecifiers(readText(f))) {
      const n = pkgName(spec)
      if (n) out.add(n)
    }
  }
  return [...out].sort(cmp)
}

export function missingPackages(pkgs: string[], pj: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }): string[] {
  const have = new Set([...Object.keys(pj.dependencies ?? {}), ...Object.keys(pj.devDependencies ?? {})])
  return pkgs.filter((p) => !have.has(p))
}

export function installPackages(pkgs: string[]): void {
  if (!pkgs.length) return
  execFileSync("npm", ["install", "--save-exact", ...pkgs], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
}
