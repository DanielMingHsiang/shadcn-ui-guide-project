import fs from "node:fs"
import { fromRoot, readText, writeText } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"
import type { Item } from "./types"

const FILE = () => fromRoot("reference", "guide-stamps.json")

export function readStamps(): Record<string, Record<string, string>> {
  return fs.existsSync(FILE()) ? JSON.parse(readText(FILE())) : {}
}

export function guideInputs(item: Item): string[] {
  const dir = item.kind === "ai-element" ? `reference/ai-elements/${item.name}` : `reference/components/${item.name}`
  return [item.docPath, `${dir}/api.md`, ...item.demos.map((d) => d.path), ...item.uiFiles]
    .filter((p): p is string => !!p && fs.existsSync(fromRoot(p)))
}

/** `key` is `itemKey(item)`, e.g. "dialog" or "ai-elements/message". */
export function writeStamp(key: string, inputs: string[]): void {
  const stamps = readStamps()
  stamps[key] = Object.fromEntries(inputs.map((p) => [p, sha256(readText(fromRoot(p)))]))
  const sorted = Object.fromEntries(Object.entries(stamps).sort(([a], [b]) => cmp(a, b)))
  writeText(FILE(), JSON.stringify(sorted, null, 2))
}

export function staleGuides(stamps: Record<string, Record<string, string>>, hashes: Record<string, string>): { item: string; changedInputs: string[] }[] {
  const out: { item: string; changedInputs: string[] }[] = []
  for (const [item, inputs] of Object.entries(stamps)) {
    const changed = Object.entries(inputs).filter(([p, h]) => hashes[p] !== h).map(([p]) => p).sort()
    if (changed.length) out.push({ item, changedInputs: changed })
  }
  return out.sort((a, b) => cmp(a.item, b.item))
}
