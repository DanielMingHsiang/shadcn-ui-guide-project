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

/** "^3.25.76" → "3", "^0.4.4" → "0.4"; null for non-caret specs (exact pins, canaries, tags). */
function caretLine(range: string): string | null {
  const m = range.match(/^\^(\d+)\.(\d+)/)
  if (!m) return null
  return m[1] === "0" ? `0.${m[2]}` : m[1]
}
function versionLine(version: string, like: string): string {
  const [maj, min] = version.split(".")
  return like.startsWith("0.") ? `${maj}.${min}` : maj
}

/**
 * npm install specs so generated code runs on the dependency lines upstream was written for:
 * missing packages get the upstream range (or latest if upstream does not declare them);
 * installed packages on a different caret line than upstream are realigned.
 */
/** keep: packages owned by the CLI-installed components/ui — their installed versions are never changed. */
export function upstreamInstallSpecs(pkgs: string[], upstreamDeps: Record<string, string>, installed: Record<string, string>, keep: Set<string> = new Set()): string[] {
  const out: string[] = []
  for (const p of pkgs) {
    const range = upstreamDeps[p]
    if (!(p in installed)) {
      out.push(range ? `${p}@${range}` : p)
      continue
    }
    if (keep.has(p)) continue
    const line = range ? caretLine(range) : null
    if (line && versionLine(installed[p], line) !== line) out.push(`${p}@${range}`)
  }
  return out.sort(cmp)
}

/** Package names referenced by CSS `@import "<pkg>[/…]"` (e.g. tailwindcss, tw-animate-css, shadcn/tailwind.css). */
export function cssImportedPackages(css: string): string[] {
  const out = new Set<string>()
  for (const m of css.matchAll(/@import\s+["']([^"']+)["']/g)) {
    const n = pkgName(m[1])
    if (n) out.add(n)
  }
  return [...out].sort(cmp)
}

/** Runtime dependencies that nothing imports any more (report only; never removed automatically). */
// Required at runtime without being imported by our code (peer of react / next).
const IMPLICIT_RUNTIME = new Set(["react-dom"])

export function unusedDependencies(deps: Record<string, string>, used: Set<string>): string[] {
  return Object.keys(deps).filter((d) => !used.has(d) && !IMPLICIT_RUNTIME.has(d)).sort(cmp)
}
