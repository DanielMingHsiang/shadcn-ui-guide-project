import fs from "node:fs"
import path from "node:path"
import { CODE, DOC_SECTIONS, EXCLUDED_DOCS, OUT, type DocSection } from "./config"
import { cmp } from "../lib/sort"
import { convertMdx } from "./mdx-to-md"
import { readText, toPosix, writeText, fromRoot } from "../lib/paths"
import type { DemoRef, Item } from "./types"

export interface DocsOptions {
  outRoot: string
  demoNames: string[]
  showcaseNames: string[]
  blocks: { name: string; registryDependencies: string[] }[]
  only?: string[]
  sections?: DocSection[]   // defaults to DOC_SECTIONS; tests pass a subset
}

export function convertDocs(upstreamDir: string, o: DocsOptions) {
  const items: Item[] = []
  const guides: { path: string; title: string; demos: DemoRef[] }[] = []
  const changelog: { path: string; title: string }[] = []
  const unconverted: { file: string; line: number; text: string }[] = []
  const excluded: string[] = []
  const demoSet = new Set(o.demoNames)
  const itemDirs = new Map<string, string>() // "/docs/components/base/dialog" → "reference/components/dialog/docs.official.md"

  const sections = o.sections ?? DOC_SECTIONS
  // Pass 1: compute link targets for every doc page.
  for (const s of sections) {
    const dir = path.join(upstreamDir, CODE.docs, s.upstream)
    if (!fs.existsSync(dir)) continue
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort(cmp)) {
      const slug = f.replace(/\.mdx$/, "")
      const route = s.upstream === "(root)" ? `/docs/${slug}` : `/docs/${s.upstream}/${slug}`.replace(/\/index$/, "")
      const dest = s.kind === "item" ? `${OUT.reference}/${s.dest}/${slug}/docs.official.md` : `${OUT.reference}/${s.dest}/${slug}.official.md`
      itemDirs.set(route, dest)
    }
  }

  for (const s of sections) {
    const dir = path.join(upstreamDir, CODE.docs, s.upstream)
    if (!fs.existsSync(dir)) throw new Error(`Upstream doc section missing: ${s.upstream}`)
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort(cmp)) {
      const upstreamRel = `${s.upstream}/${f}`
      if (EXCLUDED_DOCS.includes(upstreamRel)) {
        excluded.push(upstreamRel)
        continue
      }
      const slug = f.replace(/\.mdx$/, "")
      if (o.only && s.kind === "item" && !o.only.includes(s.itemKind === "ai-element" ? `ai-elements/${slug}` : slug)) continue
      const dest = itemDirs.get(s.upstream === "(root)" ? `/docs/${slug}` : `/docs/${s.upstream}/${slug}`.replace(/\/index$/, ""))!
      const destDir = path.posix.dirname(dest)
      const res = convertMdx(readText(path.join(dir, f)), {
        file: `${CODE.docs}/${upstreamRel}`,
        demoPath: (n) => (demoSet.has(n) ? `${OUT.examples}/${n}.tsx` : o.showcaseNames.includes(n) ? `${OUT.showcase}/${n}.tsx` : null),
        docLink: (href) => {
          const target = itemDirs.get(href.split("#")[0])
          return target ? toPosix(path.posix.relative(destDir, target)) : null
        },
        componentsList: () =>
          [...itemDirs.entries()].filter(([r]) => r.startsWith("/docs/components/base/")).map(([r, t]) => `- [${r.split("/").pop()}](${path.posix.relative(destDir, t)})`).join("\n"),
      })
      writeText(path.join(o.outRoot, dest), res.markdown)
      for (const u of res.unconverted) unconverted.push({ file: dest, ...u })

      if (s.kind === "item") {
        const uiFile = `components/ui/${slug}.tsx`
        items.push({
          name: slug,
          kind: s.itemKind!,
          title: res.title,
          description: res.description,
          docPath: dest,
          demos: res.demos, // unreferenced demos are assigned after all pages are read
          showcase: o.showcaseNames.includes(`${slug}-example`) ? `${OUT.showcase}/${slug}-example.tsx` : null,
          blocks: o.blocks.filter((b) => b.registryDependencies.includes(slug)).map((b) => b.name).sort(),
          uiFiles: fs.existsSync(fromRoot(uiFile)) ? [uiFile] : [],
          npmDeps: [],
          adapted: false,
        })
      } else if (s.kind === "changelog") {
        changelog.push({ path: dest, title: res.title })
      } else {
        guides.push({ path: dest, title: res.title, demos: res.demos })
      }
    }
  }

  // Unreferenced demos: referenced by NO doc page. Assign each to the item with the longest
  // matching name prefix (components win ties over AI Elements), e.g. context-menu-x → context-menu.
  const referenced = new Set([...items, ...guides].flatMap((x) => x.demos.map((d) => d.name)))
  const candidates = [...items].sort((a, b) => b.name.length - a.name.length || (a.kind === "component" ? -1 : 1))
  for (const n of o.demoNames) {
    if (referenced.has(n)) continue
    const owner = candidates.find((i) => n === i.name || n.startsWith(`${i.name}-`))
    owner?.demos.push({ name: n, section: "", path: `${OUT.examples}/${n}.tsx`, referenced: false })
  }
  return { items, guides, changelog, unconverted, excluded }
}
