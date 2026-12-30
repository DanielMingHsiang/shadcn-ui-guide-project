import type { Item } from "./types"

// Keep in sync with REGISTRY_PORT in gen-registry.ts and scripts/registry-serve.mjs.
const REG = "http://127.0.0.1:4319"

export function renderExamplesMd(item: Item, showcasePath: string | null, blocksUsing: string[]): string {
  const out = [`# ${item.title} — Examples index (generated)`, "", "> Every official demo for this item. Code lives at the listed paths; read only what you need.", ""]
  const referenced = item.demos.filter((d) => d.referenced && d.path)
  out.push("## Documented demos", "", "| Section | File |", "|---|---|")
  for (const d of referenced) out.push(`| ${d.section || "(intro)"} | \`${d.path}\` |`)
  const unref = item.demos.filter((d) => !d.referenced)
  if (unref.length) {
    out.push("", "## Unreferenced demos", "", "Official demo files not linked from the doc page.", "")
    for (const d of unref) out.push(`- \`${d.path}\``)
  }
  if (showcasePath) out.push("", "## Showcase (all variants)", "", `- \`${showcasePath}\``)
  if (blocksUsing.length) {
    out.push("", "## Blocks using this item", "")
    for (const b of blocksUsing) out.push(`- \`registry/blocks/${b}/\``)
  }
  return out.join("\n")
}

export function renderDepsMd(item: Item, hooksLib: string[], registryNames: Set<string>): string {
  const targets = registryNames.has(item.name) && item.kind !== "ai-element"
    ? [item.name]
    : item.uiFiles.map((f) => f.replace(/^components\/ui\//, "").replace(/\.tsx$/, "")).filter((n) => registryNames.has(n))
  return [
    `# ${item.title} — Dependencies (generated)`,
    "",
    "## Install offline from the local registry (preferred)",
    "",
    "Start the local registry server from the reference repo (keep it running), then run the add command in the target project.",
    "Items are self-contained; existing files in the target are skipped, never overwritten (no `--overwrite`).",
    "",
    "```bash",
    "node <REF_ROOT>/scripts/registry-serve.mjs",
    targets.length
      ? `REGISTRY_URL=${REG}/r npx shadcn add ${targets.map((t) => `${REG}/r/${t}.json`).join(" ")}`
      : "# no local registry item for this entry; use manual copy below",
    "```",
    "",
    "PowerShell: `$env:REGISTRY_URL=\"" + REG + "/r\"; npx shadcn add ...`",
    "",
    "## Manual copy (fallback)",
    "",
    "Copy these files into the same paths in the target project (do not overwrite existing files without diffing):",
    "",
    ...[...item.uiFiles, ...hooksLib].map((f) => `- \`${f}\``),
    "",
    "Then install npm packages from the internal mirror:",
    "",
    "```bash",
    `npm install ${item.npmDeps.join(" ")}`,
    "```",
  ].join("\n")
}
