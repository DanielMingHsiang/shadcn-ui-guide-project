import matter from "gray-matter"
import type { DemoRef } from "./types"

export interface ConvertContext {
  file: string
  demoPath: (name: string) => string | null
  docLink: (href: string) => string | null
  componentsList: () => string
}
export interface ConvertResult {
  markdown: string
  title: string
  description: string
  demos: DemoRef[]
  unconverted: { line: number; text: string }[]
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? null

export function convertMdx(source: string, ctx: ConvertContext): ConvertResult {
  const { data, content } = matter(source.replace(/\r\n/g, "\n"))
  const title = String(data.title ?? "")
  const description = String(data.description ?? "")
  const demos: DemoRef[] = []
  const unconverted: { line: number; text: string }[] = []

  // Split into code-fence and prose segments.
  const segments: { code: boolean; text: string }[] = []
  const fence = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm
  let last = 0
  for (const m of content.matchAll(fence)) {
    segments.push({ code: false, text: content.slice(last, m.index) })
    segments.push({ code: true, text: m[0] })
    last = m.index! + m[0].length
  }
  segments.push({ code: false, text: content.slice(last) })

  let section = ""
  const tabLabels = new Map<string, string>()
  let stepN = 0

  const prose = (text: string): string => {
    // Multi-line self-closing tags → single line, so line rules can match.
    text = text.replace(/<(ComponentPreview|ComponentSource|ComponentsList)\b[\s\S]*?\/>/g, (t) => t.replace(/\s*\n\s*/g, " "))
    // Callouts (possibly multi-line).
    text = text.replace(/<Callout\b([^>]*)>([\s\S]*?)<\/Callout>/g, (_a, attrs: string, body: string) => {
      const label = attr(attrs, "title") ?? "Note"
      const lines = body.trim().split("\n").map((l) => l.trim())
      return lines.map((l, i) => (i === 0 ? `> **${label}:** ${l}` : `> ${l}`)).join("\n")
    })
    // LinkedCard.
    text = text.replace(/<LinkedCard\b([^>]*)>([\s\S]*?)<\/LinkedCard>/g, (_a, attrs: string, inner: string) => {
      const label = inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      return `- [${label}](${attr(attrs, "href") ?? "#"})`
    })
    // Site-only JSX that carries content: links, images, directory list.
    const linkMd = (attrs: string, inner: string) => `[${inner.replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim()}](${attr(attrs, "href") ?? "#"})`
    text = text.replace(/\{\/\*[\s\S]*?\*\/\}[ \t]*\n?/g, "") // MDX comments, e.g. {/* prettier-ignore */}
    // Offline: remote images would be fetched when rendered; keep the information as text/links.
    text = text.replace(/\[!\[([^\]]*)\]\(https?:\/\/[^)\s]+\)\]\((https?:\/\/[^)\s]+)\)/g, (_a, alt: string, href: string) => `[${alt}](${href}) (online)`)
    text = text.replace(/!\[([^\]]*)\]\(((?:https?:\/\/|\/)[^)\s]+)\)/g, (_a, alt: string, src: string) => `_(image: ${alt || "image"}, online: ${src.startsWith("/") ? `https://ui.shadcn.com${src}` : src})_`)
    text = text.replace(/<Button\b[^>]*>\s*<(?:Link|a)\b([\s\S]*?)>([\s\S]*?)<\/(?:Link|a)>\s*<\/Button>/g, (_a, attrs: string, inner: string) => linkMd(attrs, inner))
    text = text.replace(/<Link\b([^>]*)>([\s\S]*?)<\/Link>/g, (_a, attrs: string, inner: string) => linkMd(attrs, inner))
    text = text.replace(/<Image\b[\s\S]*?\/>/g, (t) => `_(image: ${attr(t, "alt") ?? "screenshot"})_`)
    text = text.replace(/<DirectoryList\s*\/>/g, "See the community registry directory: https://ui.shadcn.com/docs/directory (online)")
    text = text.replace(/<AccordionTrigger\b([^>]*)>\s*([\s\S]*?)\s*<\/AccordionTrigger>/g, (_a, attrs: string, inner: string) => `<AccordionTrigger${attrs}>${inner.replace(/\s+/g, " ")}</AccordionTrigger>`)
    // TabsList blocks: harvest labels then drop.
    text = text.replace(/<TabsList\b[^>]*>([\s\S]*?)<\/TabsList>/g, (_a, inner: string) => {
      for (const t of inner.matchAll(/<TabsTrigger\b[^>]*value="([^"]+)"[^>]*>([\s\S]*?)<\/TabsTrigger>/g)) tabLabels.set(t[1], t[2].trim())
      return ""
    })

    const out: string[] = []
    for (const line of text.split("\n")) {
      const t = line.trim()
      const h = t.match(/^#{2,3}\s+(.+)$/)
      if (h) section = h[1].trim()

      if (/^<ComponentPreview\b/.test(t)) {
        const name = attr(t, "name") ?? ""
        const p = ctx.demoPath(name)
        demos.push({ name, section, path: p ?? "", referenced: true })
        out.push(p ? `Demo: \`${p}\`` : `Demo: \`${name}\` (not imported)`)
        continue
      }
      if (/^<ComponentSource\b/.test(t)) {
        const name = attr(t, "name") ?? ""
        out.push(`Source: \`${attr(t, "title") ?? `components/ui/${name}.tsx`}\``)
        continue
      }
      if (/^<ComponentsList\b/.test(t)) {
        out.push(ctx.componentsList())
        continue
      }
      if (/^<\/?(CodeTabs|Tabs|CodeCollapsibleWrapper|Accordion|AccordionItem|AccordionContent)\b[^>]*>$/.test(t) || /^<\/TabsContent>$/.test(t)) continue
      const at = t.match(/^<AccordionTrigger\b[^>]*>([\s\S]*)<\/AccordionTrigger>$/)
      if (at) {
        out.push(`**${at[1].trim()}**`)
        continue
      }
      const tc = t.match(/^<TabsContent\b[^>]*value="([^"]+)"[^>]*>$/)
      if (tc) {
        out.push(`**${tabLabels.get(tc[1]) ?? tc[1]}**`)
        continue
      }
      if (/^<Steps\b[^>]*>$/.test(t)) {
        stepN = 0
        continue
      }
      if (/^<\/Steps>$/.test(t)) continue
      const st = t.match(/^<Step>([\s\S]*)<\/Step>$/)
      if (st) {
        out.push(`${++stepN}. ${st[1].trim()}`)
        continue
      }
      if (/^<\/?[A-Z]/.test(t)) unconverted.push({ line: 0, text: t })
      out.push(line)
    }
    return out.join("\n").replace(/\]\((\/[^)\s]+)\)/g, (_a, href: string) => {
      const local = href.startsWith("/docs/") ? ctx.docLink(href) : null
      return local ? `](${local})` : `](https://ui.shadcn.com${href}) (online)`
    })
  }

  const body = segments.map((s) => (s.code ? s.text : prose(s.text))).join("")
  const markdown = `# ${title}\n\n${description}\n\n${body.replace(/\n{3,}/g, "\n\n").trim()}\n`

  // Fill real line numbers for unconverted entries.
  const lines = markdown.split("\n")
  for (const u of unconverted) u.line = lines.findIndex((l) => l.trim() === u.text) + 1
  return { markdown, title, description, demos, unconverted }
}
