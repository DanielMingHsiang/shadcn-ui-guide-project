import fs from "node:fs"
import path from "node:path"
import { CODE, OUT } from "./config"
import { rewriteImports } from "./rewrite-imports"
import { rewriteIconPlaceholders } from "./icon-placeholder"
import { rewriteRemoteAssets } from "./remote-assets"
import { listFiles, readText, toPosix, writeText } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"

export interface ImportResult {
  files: string[]
  rewrites: { file: string; note: string }[]
  unresolvedImports: { file: string; specifier: string }[]
  unresolvedIcons: { file: string; count: number }[]
  quarantined: { file: string; reason: string }[]
  rewrittenHashes: Record<string, string>
  demoNames: string[]
  showcaseNames: string[]
  blockNames: string[]
  chartNames: string[]
}

const ADAPTED_CHART = "// Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.\n"
const ADAPTED_EXAMPLE = "// Adapted from new-york-v4 (Radix) example; not an upstream Base UI file.\n"
type Kind = "example" | "showcase" | "block" | "chart" | "support"

interface Pending { code: string; binary: boolean; srcAbs: string; supportDeps: string[]; problems: string[]; block?: string }

export function importCode(upstreamDir: string, outRoot: string, opts: { only?: string[] } = {}): ImportResult {
  const res: ImportResult = { files: [], rewrites: [], unresolvedImports: [], unresolvedIcons: [], quarantined: [], rewrittenHashes: {}, demoNames: [], showcaseNames: [], blockNames: [], chartNames: [] }
  const pending = new Map<string, Pending>() // outRel → content
  const queue: { spec: string; from: string }[] = []
  const only = opts.only?.map((o) => o.replace(/^ai-elements\//, ""))
  // Subset filter only; over-inclusion (e.g. "input" also pulls input-group demos) is harmless here.
  const matchesItem = (name: string) => !only || only.some((o) => name === o || name.startsWith(`${o}-`))

  const add = (srcAbs: string, outRel: string, kind: Kind, header = "", block?: string) => {
    const entry: Pending = { code: "", binary: false, srcAbs, supportDeps: [], problems: [], block }
    if (/\.(tsx|ts)$/.test(srcAbs)) {
      let code = readText(srcAbs)
      const icons = rewriteIconPlaceholders(code)
      code = icons.code
      if (icons.unresolved) {
        res.unresolvedIcons.push({ file: outRel, count: icons.unresolved })
        entry.problems.push(`unresolved IconPlaceholder x${icons.unresolved}`)
      }
      const assets = rewriteRemoteAssets(code)
      code = assets.code
      if (assets.count) res.rewrites.push({ file: outRel, note: `${assets.count} remote image(s) → local placeholder` })
      const rw = rewriteImports(code, { kind })
      for (const note of rw.notes) res.rewrites.push({ file: outRel, note })
      for (const u of rw.unresolved) {
        res.unresolvedImports.push({ file: outRel, specifier: u })
        entry.problems.push(`unresolved import ${u}`)
      }
      for (const spec of rw.supportImports) queue.push({ spec, from: outRel })
      entry.code = header + rw.code
    } else if (/\.(json|css|md|txt)$/.test(srcAbs)) {
      entry.code = readText(srcAbs) // text: normalized to LF, no rewrites
    } else {
      entry.binary = true
    }
    pending.set(outRel, entry)
  }

  const up = (p: string) => path.join(upstreamDir, p)
  const tsx = (dir: string, re: RegExp) => (fs.existsSync(up(dir)) ? fs.readdirSync(up(dir)).filter((f) => re.test(f)).sort(cmp) : [])

  for (const f of tsx(CODE.examples, /\.tsx$/)) if (matchesItem(f.replace(/\.tsx$/, ""))) add(path.join(up(CODE.examples), f), `${OUT.examples}/${f}`, "example")
  if (!only || only.includes("forms")) for (const f of tsx(CODE.formExamples, /^form-.*\.tsx?$/)) add(path.join(up(CODE.formExamples), f), `${OUT.examples}/${f}`, "example", ADAPTED_EXAMPLE)
  for (const f of tsx(CODE.showcase, /-example\.tsx$/)) if (!only || only.includes(f.replace(/-example\.tsx$/, ""))) add(path.join(up(CODE.showcase), f), `${OUT.showcase}/${f}`, "showcase")
  const blockDirs = fs.readdirSync(up(CODE.blocks), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort(cmp)
  for (const name of blockDirs) {
    if (only && !only.includes(name)) continue
    const dir = path.join(up(CODE.blocks), name)
    for (const file of listFiles(dir)) add(file, `${OUT.blocks}/${name}/${toPosix(path.relative(dir, file))}`, "block", "", name)
  }
  for (const f of tsx(CODE.charts, /^chart-.*\.tsx$/)) if (!only || only.includes(f.replace(/\.tsx$/, ""))) add(path.join(up(CODE.charts), f), `${OUT.charts}/${f}`, "chart", ADAPTED_CHART)

  // Support scan (transitive).
  const supportOf = new Map<string, string | null>() // spec → outRel | null
  while (queue.length) {
    const { spec, from } = queue.shift()!
    if (!supportOf.has(spec)) {
      const resolved = resolveSupport(upstreamDir, spec)
      supportOf.set(spec, resolved?.outRel ?? null)
      if (resolved && !pending.has(resolved.outRel)) add(resolved.abs, resolved.outRel, "support")
    }
    const target = supportOf.get(spec)!
    const fromEntry = pending.get(from)!
    if (target) fromEntry.supportDeps.push(target)
    else {
      res.unresolvedImports.push({ file: from, specifier: spec })
      fromEntry.problems.push(`unresolved import ${spec}`)
    }
  }

  // Relative imports must resolve to another pending file (e.g. form-next-demo.tsx → ./form-next-demo-action.ts).
  for (const [f, e] of pending) {
    if (e.binary) continue
    for (const m of e.code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"']+)["']/g)) {
      const base = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]))
      const hit = ["", ".tsx", ".ts", ".json", "/index.tsx", "/index.ts"].map((x) => base + x).find((c) => pending.has(c))
      if (hit) e.supportDeps.push(hit)
      else e.problems.push(`unresolved relative import ${m[1]}`)
    }
  }

  // Quarantine propagation.
  const bad = new Map<string, string>()
  for (const [f, e] of pending) if (e.problems.length) bad.set(f, e.problems[0])
  let changed = true
  while (changed) {
    changed = false
    for (const [f, e] of pending) {
      if (bad.has(f)) continue
      const dep = e.supportDeps.find((d) => bad.has(d))
      if (dep) {
        bad.set(f, `imports quarantined ${dep}`)
        changed = true
      }
    }
  }
  const badBlocks = new Set([...bad.keys()].map((f) => pending.get(f)!.block).filter((b): b is string => !!b))
  for (const [f, e] of pending) if (e.block && badBlocks.has(e.block) && !bad.has(f)) bad.set(f, `block ${e.block} quarantined`)

  for (const [f, e] of [...pending].sort(([a], [b]) => cmp(a, b))) {
    if (!e.binary) res.rewrittenHashes[f] = sha256(e.code)
    if (bad.has(f)) {
      res.quarantined.push({ file: f, reason: bad.get(f)! })
      continue
    }
    const dest = path.join(outRoot, f)
    if (e.binary) {
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.copyFileSync(e.srcAbs, dest)
    } else writeText(dest, e.code)
    res.files.push(f)
    if (f.startsWith(`${OUT.examples}/`) && f.endsWith(".tsx")) res.demoNames.push(path.posix.basename(f, ".tsx"))
    if (f.startsWith(`${OUT.showcase}/`)) res.showcaseNames.push(path.posix.basename(f, ".tsx"))
    if (f.startsWith(`${OUT.charts}/`)) res.chartNames.push(path.posix.basename(f, ".tsx"))
  }
  res.blockNames = blockDirs.filter((b) => (!only || only.includes(b)) && !badBlocks.has(b))
  res.unresolvedImports.sort((a, b) => cmp(a.file + a.specifier, b.file + b.specifier))
  return res
}

function resolveSupport(upstreamDir: string, spec: string): { abs: string; outRel: string } | null {
  const roots: [RegExp, string, string][] = [
    [/^@\/registry\/bases\/base\/components\/(.+)$/, CODE.baseComponents, "components"],
    [/^@\/components\/(.+)$/, CODE.siteComponents, "components"],
    [/^@\/lib\/(.+)$/, CODE.siteLib, "lib"],
    [/^@\/hooks\/(.+)$/, CODE.siteHooks, "hooks"],
  ]
  for (const [re, root, outDir] of roots) {
    const m = spec.match(re)
    if (!m) continue
    for (const suffix of [".tsx", ".ts", "/index.tsx", "/index.ts"]) {
      const abs = path.join(upstreamDir, root, m[1] + suffix)
      if (fs.existsSync(abs)) return { abs, outRel: `${OUT.support}/${outDir}/${m[1]}${suffix}` }
    }
  }
  return null
}

export function parseBlockRegistry(upstreamDir: string): { name: string; registryDependencies: string[] }[] {
  const text = readText(path.join(upstreamDir, CODE.blocks, "_registry.ts"))
  // One segment per item ("{ name: …" up to the next item), so a block without
  // registryDependencies never borrows the next block's list.
  const starts = [...text.matchAll(/\{\s*name:\s*"([^"]+)"/g)]
  return starts.map((m, i) => {
    const segment = text.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : text.length)
    const deps = segment.match(/registryDependencies:\s*\[([^\]]*)\]/)
    return { name: m[1], registryDependencies: deps ? [...deps[1].matchAll(/"([^"]+)"/g)].map((x) => x[1]) : [] }
  })
}
