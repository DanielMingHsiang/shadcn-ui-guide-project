import type { DemoRef } from "@/scripts/sync/types"

export type DemoEntry =
  | { kind: "demo"; key: string; section: string; path: string; referenced: boolean }
  | { kind: "missing"; key: string; section: string; name: string }

/** Demos with an empty path were not imported (quarantined); keep them visible with a notice. */
export function demoEntries(demos: DemoRef[]): DemoEntry[] {
  return demos.map((d) =>
    d.path
      ? { kind: "demo", key: d.path, section: d.section, path: d.path, referenced: d.referenced }
      : { kind: "missing", key: `missing:${d.name}`, section: d.section, name: d.name }
  )
}
