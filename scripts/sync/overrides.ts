import fs from "node:fs"
import path from "node:path"
import { listFiles, readText, toPosix, writeText, fromRoot } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"

const OVERRIDES = () => fromRoot("scripts", "sync", "overrides")
const HEADER = /^\/\/ override-of: ([0-9a-f]{64})\n/

/** upstreamHashes: generated posix path → sha256 of the rewritten upstream content before overriding. */
export function applyOverrides(outRoot: string, upstreamHashes: Record<string, string>): { file: string; status: "applied" | "stale" }[] {
  const results: { file: string; status: "applied" | "stale" }[] = []
  for (const abs of listFiles(OVERRIDES(), (f) => /\.(tsx|ts)$/.test(f))) {
    const target = toPosix(path.relative(OVERRIDES(), abs))
    const text = readText(abs)
    const m = text.match(HEADER)
    const status = m && upstreamHashes[target] === m[1] ? "applied" : "stale"
    writeText(path.join(outRoot, target), text.replace(HEADER, ""))
    results.push({ file: target, status })
  }
  return results.sort((a, b) => cmp(a.file, b.file))
}

export function overrideHeaderFor(rewrittenUpstream: string): string {
  return `// override-of: ${sha256(rewrittenUpstream)}\n`
}

export function hasOverride(target: string): boolean {
  return fs.existsSync(path.join(OVERRIDES(), target))
}
