import type { Manifest, SyncReport } from "./types"

const list = (title: string, rows: string[]) => (rows.length ? [`## ${title} (${rows.length})`, "", ...rows.map((r) => `- ${r}`), ""] : [`## ${title} (0)`, ""])

export function renderReport(r: SyncReport, m: Manifest): string {
  return [
    "# Sync report (generated)",
    "",
    `- Release: ${m.release}`,
    `- Upstream: ${m.upstream.repo} @ \`${m.upstream.commit}\``,
    `- shadcn CLI: ${m.cli}`,
    `- Compared with: ${m.baseline ? `\`${m.baseline.commit}\`` : "nothing (initial import)"}`,
    "",
    ...list("Added", r.added),
    ...list("Removed", r.removed),
    ...list("Changed", r.changed),
    ...list("Excluded by source map", r.excluded),
    ...list("Unresolved imports", r.unresolvedImports.map((u) => `\`${u.file}\` → \`${u.specifier}\``)),
    ...list("Unconverted MDX", r.unconvertedMdx.map((u) => `\`${u.file}:${u.line}\` \`${u.text}\``)),
    ...list("Rewrites and adaptations", r.rewrites.map((x) => `\`${x.file}\`: ${x.note}`)),
    ...list("Overrides", r.overrides.map((o) => `\`${o.file}\`: ${o.status}`)),
    ...list("Quarantined (not imported)", r.quarantined.map((q) => `\`${q.file}\`: ${q.reason}`)),
    ...list("New npm packages", r.newPackages),
    ...list("Possibly unused dependencies (not removed; check before uninstalling)", r.unusedPackages),
    ...list("UI items missing locally", r.uiMismatch.missingLocally),
    ...list("UI items extra locally", r.uiMismatch.extraLocally),
    ...list("Upstream ui entries without files (not installable)", r.uiFileless),
    ...list("Live drift (same upstream commit, but the live registry changed components/ui, components/ui-rtl or mirrored public/r files)", r.uiDrift),
    ...list("Guides needing review", r.staleGuides.map((s) => `${s.item}: ${s.changedInputs.map((c) => `\`${c}\``).join(", ")}`)),
  ].join("\n")
}
