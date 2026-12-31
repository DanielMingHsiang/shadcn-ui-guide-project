// Local offline registry (spec §5.3).
// Spike result (shadcn 4.24.1, 2026-12-31, Windows): relative `registryDependencies` resolve against the
// TARGET project's cwd and absolute Windows paths fail ("unknown scheme"); `shadcn add` also fetches
// `${REGISTRY_URL}/colors/<baseColor>.json`. Working offline recipe:
//   1. items are self-contained (all needed files inlined, no registryDependencies),
//   2. `node scripts/registry-serve.mjs` serves public/ on http://127.0.0.1:<REGISTRY_PORT>,
//   3. REGISTRY_URL=http://127.0.0.1:<port>/r npx shadcn add http://127.0.0.1:<port>/r/<item>.json
//   colors/*.json and index.json (read by `shadcn info`) are mirrored into public/r during sync.
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { fromRoot, listFiles, readText, rel, repoRoot, writeText } from "../lib/paths"
import { cmp } from "../lib/sort"
import { importSpecifiers, scanPackages } from "./deps-scan"
import type { Manifest } from "./types"

export const REGISTRY_PORT = 4319
export const BASE_COLORS = ["neutral", "stone", "zinc", "gray", "slate"]
/** Upstream files the CLI fetches from REGISTRY_URL: colors (add) and index.json (info, used by the shadcn skill). */
export const MIRRORED_FILES = ["index.json", ...BASE_COLORS.map((c) => `colors/${c}.json`)]

interface RegistryFile { path: string; type: string; target?: string }
interface RegistryItem { name: string; type: string; dependencies: string[]; registryDependencies: string[]; files: RegistryFile[] }
export interface RegistryJson { $schema: string; name: string; homepage: string; items: RegistryItem[] }

function fileType(f: string): string {
  if (f.startsWith("components/ui/")) return "registry:ui"
  if (f.startsWith("hooks/")) return "registry:hook"
  if (f.startsWith("lib/")) return "registry:lib"
  return "registry:component"
}

/**
 * localDeps: posix file → local files it imports (components/ui, hooks, lib, block-internal).
 * fileDeps:  posix file → npm packages imported by that file only.
 */
export function buildRegistryJson(
  m: Manifest,
  uiNames: string[],
  libFiles: string[],
  localDeps: Record<string, string[]>,
  fileDeps: Record<string, string[]>
): RegistryJson {
  const closure = (start: string[]): string[] => {
    const seen: string[] = []
    const stack = [...start].reverse()
    while (stack.length) {
      const f = stack.pop()!
      if (seen.includes(f)) continue
      seen.push(f)
      for (const d of [...(localDeps[f] ?? [])].reverse()) stack.push(d)
    }
    return seen
  }
  const deps = (files: string[]) => [...new Set(files.flatMap((f) => fileDeps[f] ?? []))].sort(cmp)
  const items: RegistryItem[] = []

  for (const f of [...libFiles].sort(cmp)) {
    const files = closure([f])
    items.push({ name: f.replace(/^(hooks|lib)\//, "").replace(/\.tsx?$/, ""), type: fileType(f), dependencies: deps(files), registryDependencies: [], files: files.map((p) => ({ path: p, type: fileType(p) })) })
  }
  for (const n of [...uiNames].sort(cmp)) {
    const files = closure([`components/ui/${n}.tsx`])
    items.push({ name: n, type: "registry:ui", dependencies: deps(files), registryDependencies: [], files: files.map((p) => ({ path: p, type: fileType(p) })) })
  }
  for (const b of m.blocks) {
    const own = b.files.filter((f) => /\.(tsx|ts|json)$/.test(f))
    const all = closure(own)
    const files: RegistryFile[] = all.map((f) => {
      if (!f.startsWith(`registry/blocks/${b.name}/`)) return { path: f, type: fileType(f) }
      const rest = f.replace(`registry/blocks/${b.name}/`, "")
      if (rest === "page.tsx") return { path: f, type: "registry:page", target: `app/${b.name}/page.tsx` }
      if (rest.startsWith("components/")) return { path: f, type: "registry:component", target: rest }
      // Files next to page.tsx (e.g. dashboard-01/data.json imported as "./data.json") stay next to the page.
      return { path: f, type: "registry:file", target: `app/${b.name}/${rest}` }
    })
    items.push({ name: b.name, type: "registry:block", dependencies: deps(all), registryDependencies: [], files })
  }
  return { $schema: "https://ui.shadcn.com/schema/registry.json", name: "shadcn-reference", homepage: "about:blank", items }
}

/** Resolve a module specifier from `from` to an existing posix repo file, or null. */
function resolveLocal(from: string, spec: string): string | null {
  let base: string | null = null
  const m = spec.match(/^@\/(.+)$/)
  if (m) base = m[1]
  else if (spec.startsWith(".")) base = rel(fromRoot(from, "..", spec))
  if (!base) return null
  for (const x of ["", ".tsx", ".ts", ".json", "/index.tsx", "/index.ts"]) {
    const c = base + x
    if (fs.existsSync(fromRoot(c)) && fs.statSync(fromRoot(c)).isFile()) return c
  }
  return null
}

export function genRegistry(m: Manifest, uiNames: string[]): void {
  const libFiles = [...listFiles(fromRoot("hooks")), ...listFiles(fromRoot("lib"))].map(rel).filter((f) => /\.tsx?$/.test(f))
  const localDeps: Record<string, string[]> = {}
  const fileDeps: Record<string, string[]> = {}
  const visit = (f: string) => {
    if (f in localDeps) return
    const text = /\.(tsx?|jsx?)$/.test(f) ? readText(fromRoot(f)) : ""
    localDeps[f] = [...new Set(importSpecifiers(text).map((s) => resolveLocal(f, s)).filter((x): x is string => !!x && x !== f))]
    fileDeps[f] = /\.(tsx?|jsx?)$/.test(f) ? scanPackages([fromRoot(f)]).filter((p) => p !== "react" && p !== "react-dom") : []
    for (const d of localDeps[f]) visit(d)
  }
  for (const f of [...uiNames.map((n) => `components/ui/${n}.tsx`), ...libFiles, ...m.blocks.flatMap((b) => b.files)]) visit(f)
  writeText(fromRoot("registry.json"), JSON.stringify(buildRegistryJson(m, uiNames, libFiles, localDeps, fileDeps), null, 2))
  execFileSync("npx", ["shadcn", "build"], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
}

/**
 * Fetch every file the offline CLI reads from REGISTRY_URL. All-or-nothing: a missing color or
 * index file would silently break offline `shadcn add` / `shadcn info`, so any failure throws.
 * Note: these come from the LIVE site (not the pinned commit); see UPDATE-SOP.md "已知例外".
 */
export async function fetchMirroredFiles(fetchImpl: typeof fetch = fetch): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {}
  for (const f of MIRRORED_FILES) {
    const url = `https://ui.shadcn.com/r/${f}`
    const res = await fetchImpl(url, { signal: AbortSignal.timeout(30_000) })
    if (!res.ok) throw new Error(`mirror failed: ${url} → HTTP ${res.status}`)
    out[f] = await res.json()
  }
  return out
}

/** Write the mirrored files into public/r (connected machine only). */
export async function mirrorRegistryAssets(): Promise<string[]> {
  const files = await fetchMirroredFiles()
  for (const [f, json] of Object.entries(files)) writeText(fromRoot("public", "r", ...f.split("/")), JSON.stringify(json, null, 2))
  return Object.keys(files).map((f) => `public/r/${f}`)
}
