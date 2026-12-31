import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { CODE, OUT, UPSTREAM_REPO } from "./config"
import { addSparsePaths, fetchUpstream } from "./fetch-upstream"
import { importCode, parseBlockRegistry } from "./import-code"
import { applyOverrides } from "./overrides"
import { convertDocs } from "./docs"
import { parseUiItemNames, installUi, installUiRtl, reconcileUi, recoverComponentsJson } from "./ui-install"
import { scanPackages, installPackages, importSpecifiers, upstreamInstallSpecs, cssImportedPackages, unusedDependencies } from "./deps-scan"
import { pinExactVersions } from "../lib/pin-versions"
import { genRegistry, mirrorRegistryAssets } from "./gen-registry"
import { referencedPublicAssets } from "./public-assets"
import { isGeneratedReferenceFile } from "./generated-paths"
import { withTempDir } from "../lib/tempdir"
import { extractApi, renderApiMd } from "./gen-api"
import { renderExamplesMd, renderDepsMd, type ItemDeps } from "./gen-item-files"
import { renderIndexMd, renderLlmsTxt, renderDemoMap } from "./gen-indexes"
import { renderTokensMd, renderVersionsMd } from "./gen-manifest"
import { renderReport } from "./report"
import { readStamps, staleGuides } from "./guide-stamps"
import { fromRoot, listFiles, readText, rel, writeText, repoRoot } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"
import { approxTokens } from "../lib/tokens"
import { itemKey, type Item, type Manifest, type SyncReport } from "./types"

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const flag = (name: string) => process.argv.includes(`--${name}`)

const GENERATED_DIRS = ["registry", "reference/changelog", "reference/blocks", "reference/charts", "reference/official-skills", ".claude/skills/shadcn", "app/_generated", "public/r"]


function clean(prev: Manifest | null) {
  for (const a of prev?.publicAssets ?? []) fs.rmSync(fromRoot("public", a), { force: true })
  for (const d of GENERATED_DIRS) fs.rmSync(fromRoot(d), { recursive: true, force: true })
  for (const f of listFiles(fromRoot("reference"), (f) => isGeneratedReferenceFile(f))) fs.rmSync(f)
  fs.rmSync(fromRoot("registry.json"), { force: true })
}

function copyTree(src: string, dest: string) {
  for (const f of listFiles(src)) {
    const out = path.join(dest, path.relative(src, f))
    // Text files are written with LF so output does not depend on the clone's autocrlf setting.
    if (/\.(md|mdx|ts|tsx|js|mjs|json|ya?ml|css|txt)$/.test(f)) writeText(out, readText(f))
    else {
      fs.mkdirSync(path.dirname(out), { recursive: true })
      fs.copyFileSync(f, out)
    }
  }
}

async function main() {
  const root = repoRoot()
  const prev: Manifest | null = fs.existsSync(fromRoot("reference/manifest.json")) ? JSON.parse(readText(fromRoot("reference/manifest.json"))) : null
  const only = arg("only")?.split(",")
  const up = arg("upstream-dir") ? { dir: arg("upstream-dir")!, commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: arg("upstream-dir")!, encoding: "utf8" }).trim() } : fetchUpstream({ commit: arg("commit") })

  // Reuse this checkout for later runs: npm run sync -- --upstream-dir <path> (e.g. --print-hash, --skip-install).
  console.log(`upstream checkout: ${up.dir} @ ${up.commit}`)
  if (recoverComponentsJson(root)) console.log("restored components.json left switched by an interrupted sync")
  clean(prev)

  // 3. code
  const imp = importCode(up.dir, root, { only })
  const overrides = applyOverrides(root, imp.rewrittenHashes)
  // An override may rescue a quarantined file: treat it as imported from here on.
  for (const o of overrides) {
    if (imp.files.includes(o.file)) continue
    imp.files.push(o.file)
    if (o.file.startsWith(`${OUT.examples}/`) && o.file.endsWith(".tsx")) imp.demoNames.push(path.posix.basename(o.file, ".tsx"))
    if (o.file.startsWith(`${OUT.charts}/`)) imp.chartNames.push(path.posix.basename(o.file, ".tsx"))
  }
  imp.files.sort(cmp)
  imp.demoNames.sort(cmp)
  imp.chartNames.sort(cmp)

  // Static assets demos reference from upstream's public/ (e.g. /avatars/shadcn.jpg, /placeholder.svg).
  const publicAssets = [...new Set(imp.files.filter((f) => /\.(tsx|ts)$/.test(f)).flatMap((f) => referencedPublicAssets(readText(fromRoot(f)))))].sort(cmp)
  const missingAssets: string[] = []
  if (publicAssets.length) {
    addSparsePaths(up.dir, publicAssets.map((a) => `/${CODE.publicDir}/${a}`))
    for (const a of publicAssets) {
      const src = path.join(up.dir, CODE.publicDir, a)
      if (!fs.existsSync(src)) {
        missingAssets.push(a)
        continue
      }
      fs.mkdirSync(path.dirname(fromRoot("public", a)), { recursive: true })
      fs.copyFileSync(src, fromRoot("public", a))
    }
  }
  for (const a of missingAssets) imp.rewrites.push({ file: `public/${a}`, note: "referenced asset not found upstream" })

  // 4. skills
  copyTree(path.join(up.dir, CODE.skillShadcn), fromRoot(OUT.skillShadcn))
  copyTree(path.join(up.dir, CODE.skillMigrate), fromRoot(OUT.skillMigrate))

  // 6. ui install (before docs so uiFiles resolve)
  const { names: uiNames, fileless: uiFileless } = parseUiItemNames(up.dir)
  if (!flag("skip-install")) {
    installUi(uiNames)
    installUiRtl(uiNames) // components/ui-rtl for the *-rtl demos
  }
  const uiMismatch = reconcileUi(uiNames)
  const uiInstalled = uiNames.filter((n) => fs.existsSync(fromRoot(`components/ui/${n}.tsx`)))

  // 5. docs
  const blocks = parseBlockRegistry(up.dir).filter((b) => imp.blockNames.includes(b.name)) // drops quarantined blocks
  const docs = convertDocs(up.dir, { outRoot: root, demoNames: imp.demoNames, showcaseNames: imp.showcaseNames, blocks, only })

  // composite uiFiles from demo imports
  const uiImport = /["']@\/components\/ui\/([\w-]+)["']/g
  for (const it of docs.items) {
    const set = new Set(it.uiFiles)
    for (const d of it.demos.filter((d) => d.path)) {
      for (const m of readText(fromRoot(d.path)).matchAll(uiImport)) set.add(`components/ui/${m[1]}.tsx`)
    }
    it.uiFiles = [...set].filter((f) => fs.existsSync(fromRoot(f))).sort()
    it.adapted = it.demos.some((d) => imp.rewrites.some((r) => r.file === d.path && r.note.startsWith("style ")))
  }

  // ui-only items
  const documented = new Set(docs.items.map((i) => i.name))
  const uiOnly: Item[] = uiNames.filter((n) => !documented.has(n) && fs.existsSync(fromRoot(`components/ui/${n}.tsx`)) && (!only || only.includes(n))).map((n) => ({
    name: n, kind: "ui-only", title: n, description: "UI file without an official doc page.", docPath: null, demos: [], showcase: null, blocks: [], uiFiles: [`components/ui/${n}.tsx`], npmDeps: [], adapted: false,
  }))
  const items = [...docs.items, ...uiOnly].sort((a, b) => cmp(a.name, b.name))

  // 7. packages
  const codeFiles = [
    ...listFiles(fromRoot("registry"), (f) => /\.(tsx|ts)$/.test(f)),
    ...listFiles(fromRoot("components/ui")),
    ...listFiles(fromRoot("reference"), (f) => /[\\/]snippets[\\/][^\\/]+\.tsx$/.test(f)),
  ]
  const scanned = scanPackages(codeFiles)
  // Install on the dependency lines upstream wrote the demos for (e.g. zod 3, not the latest major).
  const upstreamPj = JSON.parse(readText(path.join(up.dir, CODE.packageJson)))
  const installed = Object.fromEntries(
    scanned.filter((p) => fs.existsSync(fromRoot("node_modules", p, "package.json"))).map((p) => [p, JSON.parse(readText(fromRoot("node_modules", p, "package.json"))).version])
  )
  const uiOwned = new Set(scanPackages(listFiles(fromRoot("components/ui"))))
  const specs = upstreamInstallSpecs(scanned, { ...upstreamPj.devDependencies, ...upstreamPj.dependencies }, installed, uiOwned)
  if (specs.length) console.log(`installing on upstream lines: ${specs.join(" ")}`)
  installPackages(specs)
  pinExactVersions() // shadcn add / npm may have written caret ranges
  // Closures over local imports (transitive, .ts/.tsx/index).
  const resolveUnder = (re: RegExp) => (spec: string): string | null => {
    const m = spec.match(re)
    if (!m) return null
    return ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((x) => m[1] + x).find((c) => fs.existsSync(fromRoot(c)) && fs.statSync(fromRoot(c)).isFile()) ?? null
  }
  const closure = (start: string[], resolve: (spec: string) => string | null): string[] => {
    const seen = new Set<string>()
    const stack = [...start]
    while (stack.length) {
      const f = stack.pop()!
      if (seen.has(f) || !fs.existsSync(fromRoot(f))) continue
      seen.add(f)
      for (const spec of importSpecifiers(readText(fromRoot(f)))) {
        const local = resolve(spec)
        if (local) stack.push(local)
      }
    }
    return [...seen].sort(cmp)
  }
  // What a project must copy: the item's own ui file (or, for composite items, the ui files its demos use)
  // plus everything those import from components/ui, hooks, lib — the same content as the registry item.
  const installable = resolveUnder(/^@\/((?:components\/ui|hooks|lib)\/.+)$/)
  // Everything the official demos touch (adds site support files and demo-only packages).
  const demoReach = resolveUnder(/^@\/((?:components\/ui|hooks|lib|registry\/_support)\/.+)$/)
  const noReact = (p: string) => p !== "react" && p !== "react-dom" && p !== "next"
  const itemDeps = new Map<string, ItemDeps>()
  for (const it of items) {
    const ownFile = `components/ui/${it.name}.tsx`
    const start = it.kind !== "ai-element" && fs.existsSync(fromRoot(ownFile)) ? [ownFile] : it.uiFiles
    const files = closure(start, installable)
    const packages = scanPackages(files.map((f) => fromRoot(f))).filter(noReact)
    const demoFiles = closure([...files, ...it.demos.filter((d) => d.path).map((d) => d.path)], demoReach)
    const demoPackages = scanPackages(demoFiles.map((f) => fromRoot(f))).filter((p) => noReact(p) && !packages.includes(p))
    itemDeps.set(itemKey(it), { files: [...start, ...files.filter((f) => !start.includes(f))], packages, demoPackages })
    it.npmDeps = packages
  }

  // 8. per-item files
  const allUi = listFiles(fromRoot("components/ui"))
  for (const it of items) {
    const dir = it.kind === "ai-element" ? `reference/ai-elements/${it.name}` : `reference/components/${it.name}`
    const own = it.uiFiles.filter((f) => f === `components/ui/${it.name}.tsx`)
    const apiFiles = own.length ? own : it.uiFiles
    writeText(fromRoot(dir, "api.md"), renderApiMd(it.name, apiFiles.map((f) => extractApi(fromRoot(f), allUi))))
    if (it.kind !== "ui-only") writeText(fromRoot(dir, "examples.md"), renderExamplesMd(it, it.showcase, it.blocks))
    writeText(fromRoot(dir, "deps.md"), renderDepsMd(it, itemDeps.get(itemKey(it))!, new Set(uiInstalled)))
  }

  // 9. tokens, versions
  const uiSources = Object.fromEntries(allUi.map((f) => [rel(f), readText(f)]))
  writeText(fromRoot("reference/theming/tokens.md"), renderTokensMd(readText(fromRoot("app/globals.css")), uiSources))
  const versionOf = (p: string) => (fs.existsSync(fromRoot("node_modules", p, "package.json")) ? JSON.parse(readText(fromRoot("node_modules", p, "package.json"))).version : null)
  const versions: Record<string, string> = {}
  for (const p of ["next", "react", "react-dom", "vite", "tailwindcss", "@base-ui/react", "lucide-react", "recharts", "shadcn", "typescript"]) {
    const v = versionOf(p)
    if (v) versions[p] = v
  }
  const starterVersions: Record<string, Record<string, string>> = {}
  for (const st of ["starter-next", "starter-vite"]) {
    const pjPath = fromRoot("templates", st, "package.json")
    if (!fs.existsSync(pjPath)) continue
    const spj = JSON.parse(readText(pjPath))
    const all: Record<string, string> = { ...spj.devDependencies, ...spj.dependencies }
    starterVersions[st] = Object.fromEntries(Object.keys(versions).concat("vite").filter((k) => all[k]).map((k) => [k, all[k]]))
  }
  // "vite" in the reference column is only a transitive dev dependency (vitest); show it per starter instead.
  delete versions.vite
  writeText(fromRoot("reference/VERSIONS.md"), renderVersionsMd(versions, starterVersions))

  // 10. demo map + routes
  const blockPages = imp.files.filter((f) => /^registry\/blocks\/[^/]+\/page\.tsx$/.test(f))
  const snippetPaths = listFiles(fromRoot("reference"), (f) => /[\\/]snippets[\\/][^\\/]+\.tsx$/.test(f)).map(rel)
  const demoPaths = imp.files.filter((f) => /^registry\/(examples|showcase|charts)\/[^/]+\.tsx$/.test(f)).concat(blockPages, snippetPaths)
  writeText(fromRoot("app/_generated/demos.ts"), renderDemoMap(demoPaths))
  writeText(fromRoot("app/_generated/routes.json"), JSON.stringify({
    components: items.filter((i) => i.kind !== "ai-element").map((i) => i.name),
    aiElements: items.filter((i) => i.kind === "ai-element").map((i) => i.name),
    blocks: imp.blockNames,
    charts: imp.chartNames,
    guides: docs.guides.map((g) => g.path.replace(/^reference\/guides\//, "").replace(/\.official\.md$/, "")),
  }, null, 2))

  // 11. indexes
  const tokensByPath: Record<string, number> = {}
  for (const f of listFiles(fromRoot("reference"), (f) => f.endsWith("AI-GUIDE.md"))) tokensByPath[rel(f)] = approxTokens(readText(f))
  writeText(fromRoot("reference/INDEX.md"), renderIndexMd(items, tokensByPath))
  const dirOfItem = (i: Item) => (i.kind === "ai-element" ? `reference/ai-elements/${i.name}` : `reference/components/${i.name}`)
  writeText(fromRoot("reference/llms.txt"), renderLlmsTxt(items, docs.guides, (i) => fs.existsSync(fromRoot(dirOfItem(i), "AI-GUIDE.md"))))
  writeText(fromRoot("reference/blocks/INDEX.md"), ["# Blocks (generated)", "", ...blocks.map((b) => `- \`registry/blocks/${b.name}/\` — uses ${b.registryDependencies.join(", ")}`)].join("\n"))
  writeText(fromRoot("reference/charts/INDEX.md"), ["# Charts (generated, adapted from new-york-v4)", "", ...imp.chartNames.map((c) => `- \`registry/charts/${c}.tsx\``)].join("\n"))

  // 12. local registry (self-contained items + mirrored colors; see gen-registry.ts header)
  const manifestBlocks = blocks.map((b) => ({ name: b.name, files: imp.files.filter((f) => f.startsWith(`registry/blocks/${b.name}/`)), registryDependencies: b.registryDependencies }))
  genRegistry({ blocks: manifestBlocks } as unknown as Manifest, uiInstalled)
  const mirrored = await mirrorRegistryAssets()
  if (!mirrored.length) throw new Error("could not mirror registry colors from ui.shadcn.com (sync needs network)")

  // 13–15. manifest + report
  writeText(fromRoot("reference/LICENSE-shadcn.md"), readText(path.join(up.dir, "LICENSE.md")))
  const generated = [
    ...listFiles(fromRoot("registry")), ...listFiles(fromRoot("app/_generated")), ...listFiles(fromRoot(".claude/skills/shadcn")),
    ...listFiles(fromRoot("reference"), (f) => isGeneratedReferenceFile(f) || /reference[\\/](changelog|blocks|charts|official-skills)[\\/]/.test(f)),
    fromRoot("reference/INDEX.md"), fromRoot("reference/llms.txt"), fromRoot("reference/VERSIONS.md"), fromRoot("reference/theming/tokens.md"),
    ...allUi,
    ...listFiles(fromRoot("components", "ui-rtl")),
    ...listFiles(fromRoot("public", "r")),
    fromRoot("registry.json"),
  ]
  const hashes = Object.fromEntries(generated.map((f) => [rel(f), sha256(readText(f))]).sort(([a], [b]) => cmp(a, b)))
  const commitDate = execFileSync("git", ["log", "-1", "--format=%cs"], { cwd: up.dir, encoding: "utf8" }).trim()
  const release = arg("release") ?? (prev && prev.upstream.commit === up.commit ? prev.release : nextRelease(commitDate))
  const manifest: Manifest = {
    release,
    upstream: { repo: UPSTREAM_REPO, commit: up.commit },
    cli: versions.shadcn,
    items,
    blocks: manifestBlocks,
    charts: imp.chartNames.map((c) => ({ name: c, path: `registry/charts/${c}.tsx`, adapted: true as const })),
    guides: docs.guides,
    changelog: docs.changelog,
    hashes,
    packages: scanPackages(codeFiles),
    only: only ?? null,
    publicAssets: publicAssets.filter((a) => !missingAssets.includes(a)),
    excluded: docs.excluded,
    // A subset (--only) sync is never a baseline: the first full sync reports as "initial import".
    baseline: !prev || prev.only ? null : prev.upstream.commit === up.commit ? prev.baseline : { commit: prev.upstream.commit, hashes: prev.hashes, packages: prev.packages },
  }
  const base = manifest.baseline
  const prevHashes = base?.hashes ?? {}
  const report: SyncReport = {
    added: Object.keys(hashes).filter((k) => !(k in prevHashes)),
    removed: Object.keys(prevHashes).filter((k) => !(k in hashes)),
    changed: Object.keys(hashes).filter((k) => k in prevHashes && prevHashes[k] !== hashes[k]),
    excluded: docs.excluded,
    unresolvedImports: imp.unresolvedImports,
    unconvertedMdx: docs.unconverted,
    rewrites: imp.rewrites,
    overrides,
    quarantined: imp.quarantined.filter((q) => !overrides.some((o) => o.file === q.file)),
    newPackages: base ? manifest.packages.filter((p) => !base.packages.includes(p)) : [],
    unusedPackages: (() => {
      const codeRoots = ["registry", "components", "hooks", "lib", "app"].flatMap((d) => listFiles(fromRoot(d), (f) => /\.(tsx?|mjs)$/.test(f)))
      const used = new Set([
        ...scanPackages([...codeRoots, ...listFiles(fromRoot("reference"), (f) => /[\\/]snippets[\\/][^\\/]+\.tsx$/.test(f))]),
        ...cssImportedPackages(readText(fromRoot("app/globals.css"))),
      ])
      return unusedDependencies(JSON.parse(readText(fromRoot("package.json"))).dependencies ?? {}, used)
    })(),
    uiMismatch,
    uiFileless,
    uiDrift: prev && prev.upstream.commit === up.commit ? Object.keys(hashes).filter((k) => /^(components\/ui(-rtl)?\/|public\/r\/(colors\/|index\.json$))/.test(k) && prev.hashes[k] && prev.hashes[k] !== hashes[k]) : [],
    staleGuides: staleGuides(readStamps(), hashes),
  }
  // No baseline (first sync, or re-sync of the first commit): summarize instead of listing every file.
  if (!base) report.added = [`${report.added.length} files (initial import)`]
  writeText(fromRoot("reference/manifest.json"), JSON.stringify(manifest, null, 2))
  writeText(fromRoot("reference/SYNC-REPORT.md"), renderReport(report, manifest))
  console.log(`sync done: ${items.length} items, ${imp.files.length} code files, release ${release}`)
}

function nextRelease(commitDate: string): string {
  const base = commitDate.slice(0, 7).replace("-", ".")
  const changelog = fs.existsSync(fromRoot("CHANGELOG.md")) ? readText(fromRoot("CHANGELOG.md")) : ""
  if (!changelog.includes(`## ${base}`)) return base
  let n = 2
  while (changelog.includes(`## ${base}.${n}`)) n++
  return `${base}.${n}`
}

if (process.argv.includes("--print-hash")) {
  // Hash of the rewritten UPSTREAM content (before overrides), computed in a temp dir.
  const dir = arg("upstream-dir")
  if (!dir) throw new Error("--print-hash needs --upstream-dir <clone>")
  const target = arg("print-hash")!
  await withTempDir("print-hash-", (tmp) => {
    const res = importCode(dir, tmp)
    if (!res.rewrittenHashes[target]) throw new Error(`not a generated code path: ${target}`)
    console.log(res.rewrittenHashes[target])
  })
} else {
  main().catch((e) => {
    console.error(e)
    process.exit(1)
  })
}
