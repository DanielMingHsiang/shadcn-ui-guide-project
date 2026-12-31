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

export interface ItemDeps {
  files: string[]        // everything to copy: the item's ui files + transitive components/ui, hooks, lib
  packages: string[]     // npm packages those files import
  demoPackages: string[] // extra npm packages used only by the official demos (e.g. @tanstack/react-table)
}

export function renderDepsMd(item: Item, deps: ItemDeps, registryNames: Set<string>): string {
  const own = deps.files.filter((f) => f.startsWith("components/ui/")).map((f) => f.replace(/^components\/ui\//, "").replace(/\.tsx$/, ""))
  const targets = registryNames.has(item.name) && item.kind !== "ai-element" ? [item.name] : own.filter((n) => registryNames.has(n))
  const out = [
    `# ${item.title} — Dependencies (generated)`,
    "",
    "## Install offline from the local registry (preferred)",
    "",
    "Start the local registry server from the reference repo (keep it running), then run the add command in the target project.",
    "Items are self-contained. Identical existing files are skipped; the CLI asks before replacing a different existing file (default No; non-interactive runs skip it). Never pass `--overwrite` blindly; diff customized files.",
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
    ...deps.files.map((f) => `- \`${f}\``),
    "",
    "Then install npm packages from the internal mirror:",
    "",
    "```bash",
    deps.packages.length ? `npm install ${deps.packages.join(" ")}` : "# no npm packages beyond react",
    "```",
  ]
  if (deps.demoPackages.length) {
    out.push("", "## Used only by the official demos", "", "Install these too if you reuse the demo code (forms, tables, charts, AI SDK, …):", "", "```bash", `npm install ${deps.demoPackages.join(" ")}`, "```")
  }
  return out.join("\n")
}
