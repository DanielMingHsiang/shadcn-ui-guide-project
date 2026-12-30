import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { CODE } from "./config"
import { readText, repoRoot, fromRoot } from "../lib/paths"
import { cmp } from "../lib/sort"

export function parseUiItemNames(upstreamDir: string): { names: string[]; fileless: string[] } {
  const text = readText(path.join(upstreamDir, CODE.baseUi, "_registry.ts"))
  const starts = [...text.matchAll(/name:\s*"([^"]+)",\s*type:\s*"([^"]+)"/g)]
  const names: string[] = []
  const fileless: string[] = []
  starts.forEach((m, i) => {
    if (m[2] !== "registry:ui") return
    const segment = text.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : text.length)
    ;(/path:\s*"/.test(segment) ? names : fileless).push(m[1])
  })
  return { names: [...new Set(names)].sort(cmp), fileless: [...new Set(fileless)].sort(cmp) }
}

export function installUi(names: string[]): void {
  execFileSync("npx", ["shadcn", "add", ...names, "-y", "-o"], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
}

export function reconcileUi(names: string[]): { missingLocally: string[]; extraLocally: string[] } {
  const local = fs.readdirSync(fromRoot("components", "ui")).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, ""))
  const want = new Set(names)
  const have = new Set(local)
  return {
    missingLocally: names.filter((n) => !have.has(n)).sort(),
    extraLocally: local.filter((n) => !want.has(n)).sort(),
  }
}

type ComponentsJson = { rtl?: boolean; aliases: Record<string, string> } & Record<string, unknown>

/** components.json variant used to install the RTL-transformed set into components/ui-rtl. */
export function rtlComponentsConfig<T extends ComponentsJson>(cfg: T): T {
  return { ...cfg, rtl: true, aliases: { ...cfg.aliases, ui: "@/components/ui-rtl" } }
}

/**
 * Install the RTL-transformed copies (logical classes such as ms-auto / text-start) used by the
 * upstream *-rtl demos. Temporarily switches components.json, always restores it.
 */
export function installUiRtl(names: string[]): void {
  const file = fromRoot("components.json")
  const original = readText(file)
  fs.writeFileSync(file, JSON.stringify(rtlComponentsConfig(JSON.parse(original)), null, 2) + "\n")
  try {
    installUi(names)
  } finally {
    fs.writeFileSync(file, original)
  }
}
