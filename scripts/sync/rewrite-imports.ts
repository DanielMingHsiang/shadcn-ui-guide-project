export interface RewriteResult {
  code: string
  supportImports: string[]
  notes: string[]
  unresolved: string[]
}

const KEEP = new Set(["@/lib/utils", "@/hooks/use-mobile"])
const KEEP_PREFIX = ["@/components/ui/"]
const SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(@\/[^"']+)\2/g

export function rewriteImports(
  code: string,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars -- kind is part of the stable API (used by callers for notes)
  _ctx: { kind: "example" | "showcase" | "block" | "chart" | "support" }
): RewriteResult {
  const supportImports = new Set<string>()
  const notes = new Set<string>()
  const unresolved = new Set<string>()

  const map = (spec: string): string => {
    if (KEEP.has(spec) || KEEP_PREFIX.some((k) => spec.startsWith(k))) return spec
    if (spec === "@/registry/icons/__lucide__") return "lucide-react" // site barrel that re-exports lucide-react
    let m: RegExpMatchArray | null
    if ((m = spec.match(/^@\/styles\/([\w-]+)\/(ui|ui-rtl)\/(.+)$/))) {
      if (m[1] !== "base-nova") notes.add(`style ${m[1]} → base-nova`)
      // ui-rtl demos need the RTL-transformed set (logical classes); see installUiRtl in ui-install.ts.
      return m[2] === "ui-rtl" ? `@/components/ui-rtl/${m[3]}` : `@/components/ui/${m[3]}`
    }
    if ((m = spec.match(/^@\/registry\/bases\/base\/ui\/(.+)$/))) return `@/components/ui/${m[1]}`
    if (spec === "@/registry/bases/base/lib/utils") return "@/lib/utils"
    if ((m = spec.match(/^@\/registry\/bases\/base\/lib\/(.+)$/))) return `@/lib/${m[1]}`
    if ((m = spec.match(/^@\/registry\/bases\/base\/hooks\/(.+)$/))) return `@/hooks/${m[1]}`
    if ((m = spec.match(/^@\/registry\/bases\/base\/components\/(.+)$/))) {
      supportImports.add(spec)
      return `@/registry/_support/components/${m[1]}`
    }
    if ((m = spec.match(/^@\/registry\/new-york-v4\/ui\/(.+)$/))) {
      notes.add("adapted from new-york-v4")
      return `@/components/ui/${m[1]}`
    }
    if ((m = spec.match(/^@\/registry\/new-york-v4\/hooks\/(.+)$/))) return `@/hooks/${m[1]}`
    if (spec === "@/registry/new-york-v4/lib/utils") return "@/lib/utils"
    if ((m = spec.match(/^@\/examples\/base\/(.+)$/))) return `@/registry/examples/${m[1]}`
    if ((m = spec.match(/^@\/registry\/bases\/base\/blocks\/(.+)$/))) return `@/registry/blocks/${m[1]}`
    if ((m = spec.match(/^@\/registry\/new-york-v4\/examples\/(.+)$/))) return `@/registry/examples/${m[1]}`
    if ((m = spec.match(/^@\/(components|lib|hooks)\/(.+)$/))) {
      supportImports.add(spec)
      return `@/registry/_support/${m[1]}/${m[2]}`
    }
    unresolved.add(spec)
    return spec
  }

  const out = code.replace(SPECIFIER, (_all, lead: string, q: string, spec: string) => `${lead}${q}${map(spec)}${q}`)
  return { code: out, supportImports: [...supportImports].sort(), notes: [...notes].sort(), unresolved: [...unresolved].sort() }
}
