const TAG = /<IconPlaceholder\b([\s\S]*?)\/>/g
const LIB_ATTR = /\s+(lucide|tabler|hugeicons|phosphor|remixicon)="[^"]*"/g
const IMPORT_LINE = /^import\s*\{\s*IconPlaceholder\s*\}\s*from\s*["'][^"']*icon-placeholder["'];?\s*\n/m
const LUCIDE_IMPORT = /^import\s*\{([^}]*)\}\s*from\s*["']lucide-react["'];?\s*$/m

export function rewriteIconPlaceholders(code: string): { code: string; icons: string[]; unresolved: number } {
  if (!code.includes("IconPlaceholder")) return { code, icons: [], unresolved: 0 }
  const icons = new Set<string>()
  let unresolved = 0

  let out = code.replace(TAG, (whole, attrs: string) => {
    const name = attrs.match(/\slucide="([^"]+)"/)?.[1]
    if (!name) {
      unresolved++
      return whole
    }
    icons.add(name)
    const rest = attrs.replace(LIB_ATTR, "").replace(/\s+/g, " ").trim()
    return rest ? `<${name} ${rest} />` : `<${name} />`
  })

  if (unresolved === 0) out = out.replace(IMPORT_LINE, "")

  if (icons.size) {
    const existing = out.match(LUCIDE_IMPORT)
    const names = new Set(icons)
    if (existing) {
      for (const n of existing[1].split(",").map((s) => s.trim()).filter(Boolean)) names.add(n)
      out = out.replace(LUCIDE_IMPORT, `import { ${[...names].sort().join(", ")} } from "lucide-react"`)
    } else {
      const line = `import { ${[...names].sort().join(", ")} } from "lucide-react"\n`
      const firstImport = out.search(/^import\s/m)
      out = firstImport >= 0 ? out.slice(0, firstImport) + line + out.slice(firstImport) : line + out
    }
  }
  return { code: out, icons: [...icons].sort(), unresolved }
}
