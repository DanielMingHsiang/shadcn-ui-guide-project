import fs from "node:fs"
import path from "node:path"
import type { Item, Manifest } from "@/scripts/sync/types"

const root = process.cwd()
export const read = (p: string) => fs.readFileSync(path.join(/* turbopackIgnore: true */ root, p), "utf8")
export const exists = (p: string) => fs.existsSync(path.join(/* turbopackIgnore: true */ root, p))

export function manifest(): Manifest {
  return JSON.parse(read("reference/manifest.json"))
}
export function routes(): { components: string[]; aiElements: string[]; blocks: string[]; charts: string[]; guides: string[] } {
  return JSON.parse(read("app/_generated/routes.json"))
}
export function item(name: string, kind: "component" | "ai-element"): Item | undefined {
  return manifest().items.find((i) => i.name === name && (kind === "ai-element" ? i.kind === "ai-element" : i.kind !== "ai-element"))
}
/** Keyed by itemKey: "dialog", "ai-elements/message". */
export function categories(): Record<string, { category: string; tier: string }> {
  return exists("reference/categories.json") ? JSON.parse(read("reference/categories.json")) : {}
}
export function itemDir(i: Item) {
  return i.kind === "ai-element" ? `reference/ai-elements/${i.name}` : `reference/components/${i.name}`
}
export function snippets(i: Item): string[] {
  const dir = path.join(/* turbopackIgnore: true */ root, itemDir(i), "snippets")
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort().map((f) => `${itemDir(i)}/snippets/${f}`) : []
}
