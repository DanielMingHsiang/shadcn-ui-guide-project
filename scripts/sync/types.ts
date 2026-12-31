export type ItemKind = "component" | "ai-element" | "ui-only"
export interface DemoRef {
  name: string          // e.g. "button-outline"
  section: string       // nearest heading text, "" if none
  path: string          // posix repo path, e.g. "registry/examples/button-outline.tsx"
  referenced: boolean   // true if referenced by a doc page
}
export interface Item {
  name: string
  kind: ItemKind
  title: string
  description: string
  docPath: string | null          // reference/components/<name>/docs.official.md
  demos: DemoRef[]
  showcase: string | null         // registry/showcase/<name>-example.tsx
  blocks: string[]                // block names using this item
  uiFiles: string[]               // components/ui/*.tsx this item installs/composes
  npmDeps: string[]
  adapted: boolean                // true for charts / rhea-substituted previews
}
/** Stable identity: components use their name, AI Elements are prefixed (both have a `message`). */
export function itemKey(i: { kind: ItemKind; name: string }): string {
  return i.kind === "ai-element" ? `ai-elements/${i.name}` : i.name
}
export interface Manifest {
  release: string
  upstream: { repo: string; commit: string }
  cli: string
  items: Item[]
  blocks: { name: string; files: string[]; registryDependencies: string[] }[]
  charts: { name: string; path: string; adapted: true }[]
  guides: { path: string; title: string; demos: DemoRef[] }[]
  changelog: { path: string; title: string }[]
  hashes: Record<string, string>   // posix path → sha256 for every generated file
  packages: string[]               // npm packages imported by generated code
  only: string[] | null            // --only subset used for this sync, or null for a full sync
  publicAssets: string[]           // files copied from upstream apps/v4/public into public/ (paths relative to public/)
  excluded: string[]
  // Comparison point for the report: the last sync at a DIFFERENT upstream commit.
  // Re-syncing the same commit keeps the same baseline, so SYNC-REPORT.md is stable.
  baseline: { commit: string; hashes: Record<string, string>; packages: string[] } | null
}
export interface SyncReport {
  added: string[]; removed: string[]; changed: string[]
  excluded: string[]
  unresolvedImports: { file: string; specifier: string }[]
  unconvertedMdx: { file: string; line: number; text: string }[]
  rewrites: { file: string; note: string }[]
  overrides: { file: string; status: "applied" | "stale" }[]
  quarantined: { file: string; reason: string }[]
  newPackages: string[]
  unusedPackages: string[]      // runtime dependencies nothing imports any more (report only)
  uiMismatch: { missingLocally: string[]; extraLocally: string[] }
  uiFileless: string[]          // upstream registry:ui entries with no files (e.g. "form"); not installable
  uiDrift: string[]
  staleGuides: { item: string; changedInputs: string[] }[]
}
