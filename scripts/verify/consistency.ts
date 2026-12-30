import fs from "node:fs"
import { fromRoot, readText, listFiles, rel } from "../lib/paths"
import { itemKey, type Manifest } from "../sync/types"

export const REQUIRED_SECTIONS = {
  full: ["1. When to use", "2. Anatomy", "3. Patterns", "4. Styling & customization", "5. Extending", "6. Accessibility", "7. Pitfalls", "8. Offline integration checklist"],
  short: ["1. When to use", "4. Styling & customization", "7. Pitfalls", "8. Offline integration checklist"],
}

export function checkGuide(md: string, tier: "full" | "short", apiProps: Set<string>): string[] {
  const problems: string[] = []
  const headings = new Set([...md.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim()))
  for (const s of REQUIRED_SECTIONS[tier]) if (!headings.has(s)) problems.push(`missing section: ${s}`)
  if (apiProps.size) {
    for (const m of md.matchAll(/`([a-z]\w*)=/g)) if (!apiProps.has(m[1])) problems.push(`unknown prop: ${m[1]}`)
  }
  return problems
}

export function apiPropsOf(apiMd: string): Set<string> {
  return new Set([...apiMd.matchAll(/`([a-zA-Z]\w*)`/g)].map((m) => m[1]))
}

export function runConsistency(): string[] {
  const problems: string[] = []
  const m: Manifest = JSON.parse(readText(fromRoot("reference/manifest.json")))
  const cats: Record<string, { tier: "full" | "short" | "generated" }> = fs.existsSync(fromRoot("reference/categories.json")) ? JSON.parse(readText(fromRoot("reference/categories.json"))) : {}
  for (const it of m.items) {
    const dir = it.kind === "ai-element" ? `reference/ai-elements/${it.name}` : `reference/components/${it.name}`
    for (const p of [it.docPath, `${dir}/api.md`, `${dir}/deps.md`, ...it.demos.filter((d) => d.path).map((d) => d.path)]) {
      if (p && !fs.existsSync(fromRoot(p))) problems.push(`${it.name}: missing file ${p}`)
    }
    const tier = cats[itemKey(it)]?.tier
    const guide = fromRoot(dir, "AI-GUIDE.md")
    if (tier === "full" || tier === "short") {
      if (!fs.existsSync(guide)) problems.push(`${it.name}: missing AI-GUIDE.md (tier ${tier})`)
      else for (const p of checkGuide(readText(guide), tier, apiPropsOf(readText(fromRoot(dir, "api.md"))))) problems.push(`${it.name}: ${p}`)
    }
    if (it.kind !== "ui-only" && !tier && Object.keys(cats).length) problems.push(`${itemKey(it)}: not in categories.json`)
  }
  const index = readText(fromRoot("reference/INDEX.md"))
  for (const it of m.items) if (!index.includes(`[${it.name}]`)) problems.push(`INDEX.md missing ${it.name}`)
  for (const f of Object.keys(m.hashes)) if (!fs.existsSync(fromRoot(f))) problems.push(`manifest lists missing file ${f}`)
  // Only files we author or generate ourselves; upstream text (*.official.md, changelog, skills) cites paths of other projects.
  const ours = (f: string) => !/\.official\.md$/.test(f) && !/[\\/](changelog|official-skills)[\\/]/.test(f) && !/SYNC-REPORT\.md$/.test(f)
  for (const md of listFiles(fromRoot("reference"), (f) => f.endsWith(".md") && ours(f))) {
    for (const l of readText(md).matchAll(/`((?:registry|components|reference|hooks|lib|templates)\/[^`*<>]+\.(?:tsx|ts|md|json))`/g)) {
      if (!fs.existsSync(fromRoot(l[1]))) problems.push(`${rel(md)}: referenced path not found ${l[1]}`)
    }
  }
  return problems
}
