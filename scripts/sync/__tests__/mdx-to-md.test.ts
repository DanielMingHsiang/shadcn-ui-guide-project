import { describe, expect, it } from "vitest"
import { convertMdx, type ConvertContext } from "../mdx-to-md"

const ctx: ConvertContext = {
  file: "content/docs/components/base/button.mdx",
  demoPath: (n) => (n === "missing" ? null : `registry/examples/${n}.tsx`),
  docLink: (h) => (h === "/docs/components/base/dialog" ? "../dialog/docs.official.md" : null),
  componentsList: () => "- [Button](../button/docs.official.md)",
}

const MDX = `---
title: Button
description: Displays a button.
base: base
---

<ComponentPreview
  name="button-demo"
  previewClassName="h-auto"
/>

## Installation

<CodeTabs>

<TabsList>
  <TabsTrigger value="cli">Command</TabsTrigger>
  <TabsTrigger value="manual">Manual</TabsTrigger>
</TabsList>
<TabsContent value="cli">

\`\`\`bash
npx shadcn@latest add button
\`\`\`

</TabsContent>
<TabsContent value="manual">

<Steps className="mb-0 pt-2">

<Step>Install deps</Step>

<ComponentSource name="button" title="components/ui/button.tsx" />

<Step>Update imports</Step>

</Steps>

</TabsContent>

</CodeTabs>

## Outline

<ComponentPreview styleName="base-rhea" name="button-outline" />

<Callout title="Heads up">
Use with [Dialog](/docs/components/base/dialog) and [Theming](/docs/theming).
</Callout>

<ComponentPreview name="missing" />

\`\`\`tsx
<Button asChild>untouched</Button>
\`\`\`

<Mystery prop />
`

describe("convertMdx", () => {
  const out = convertMdx(MDX, ctx)
  it("renders title and description", () => {
    expect(out.markdown.startsWith("# Button\n\nDisplays a button.\n")).toBe(true)
    expect(out.title).toBe("Button")
  })
  it("turns previews into demo paths with sections", () => {
    expect(out.markdown).toContain("Demo: `registry/examples/button-outline.tsx`")
    expect(out.demos).toEqual([
      { name: "button-demo", section: "", path: "registry/examples/button-demo.tsx", referenced: true },
      { name: "button-outline", section: "Outline", path: "registry/examples/button-outline.tsx", referenced: true },
      { name: "missing", section: "Outline", path: "", referenced: true },
    ])
    expect(out.markdown).toContain("Demo: `missing` (not imported)")
  })
  it("flattens tabs and steps", () => {
    expect(out.markdown).toContain("**Command**")
    expect(out.markdown).toContain("**Manual**")
    expect(out.markdown).toContain("1. Install deps")
    expect(out.markdown).toContain("2. Update imports")
    expect(out.markdown).not.toMatch(/<\/?(CodeTabs|TabsList|TabsTrigger|TabsContent|Steps|Step)\b/)
  })
  it("renders component source as a path", () => {
    expect(out.markdown).toContain("Source: `components/ui/button.tsx`")
  })
  it("converts callouts and links", () => {
    expect(out.markdown).toContain("> **Heads up:** Use with [Dialog](../dialog/docs.official.md) and [Theming](https://ui.shadcn.com/docs/theming) (online).")
  })
  it("leaves code fences untouched", () => {
    expect(out.markdown).toContain("<Button asChild>untouched</Button>")
  })
  it("reports unknown JSX", () => {
    expect(out.unconverted).toEqual([{ line: expect.any(Number), text: "<Mystery prop />" }])
    expect(out.markdown).toContain("<Mystery prop />")
  })
})

describe("convertMdx site-only JSX", () => {
  const SITE = `---
title: T
description: D
---

<Button asChild size="sm">
  <Link
    href="/docs/components/base/dialog"
  >
    Open <strong>dialog</strong>
  </Link>
</Button>

<Link href="/docs/theming">Theming</Link>

<Image
  src="/images/x.png"
  alt="Screenshot of X"
  width={10}
/>

<CodeCollapsibleWrapper>

\`\`\`css
:root {}
\`\`\`

</CodeCollapsibleWrapper>

<Accordion type="single" collapsible>
  <AccordionItem value="a">
    <AccordionTrigger>Question one?</AccordionTrigger>
    <AccordionTrigger className="font-medium">
      Question two?
    </AccordionTrigger>
    <AccordionContent className="flex">
      Answer one.
    </AccordionContent>
  </AccordionItem>
</Accordion>

<DirectoryList />

{/* prettier-ignore */}
<Button asChild size="sm" className="mt-6">
  <a href="/view/base-nova/sidebar-rtl" target="_blank">View RTL Sidebar <ExternalLinkIcon /></a>
</Button>
`
  const out = convertMdx(SITE, ctx)
  it("turns Button/Link wrappers and bare Links into markdown links", () => {
    expect(out.markdown).toContain("[Open dialog](../dialog/docs.official.md)")
    expect(out.markdown).toContain("[Theming](https://ui.shadcn.com/docs/theming) (online)")
  })
  it("replaces images with their alt text", () => {
    expect(out.markdown).toContain("_(image: Screenshot of X)_")
  })
  it("unwraps CodeCollapsibleWrapper and keeps the code", () => {
    expect(out.markdown).not.toContain("CodeCollapsibleWrapper")
    expect(out.markdown).toContain(":root {}")
  })
  it("flattens accordions into bold question + answer", () => {
    expect(out.markdown).toContain("**Question one?**")
    expect(out.markdown).toContain("**Question two?**")
    expect(out.markdown).toContain("Answer one.")
    expect(out.markdown).not.toMatch(/<\/?Accordion/)
  })
  it("replaces DirectoryList with an online pointer", () => {
    expect(out.markdown).toContain("https://ui.shadcn.com/docs/directory (online)")
  })
  it("turns Button>a wrappers into links and drops MDX comments", () => {
    expect(out.markdown).toContain("[View RTL Sidebar](https://ui.shadcn.com/view/base-nova/sidebar-rtl) (online)")
    expect(out.markdown).not.toContain("prettier-ignore")
  })
  it("reports nothing unconverted for these constructs", () => {
    expect(out.unconverted).toEqual([])
  })
})

describe("convertMdx remote markdown images (offline)", () => {
  const md = `---\ntitle: T\ndescription: D\n---\n\n[![Open in v0](https://v0.app/chat-static/button.svg)](https://v0.app/chat/api/open?url=x)\n\n![Diagram](https://example.com/d.png)\n\n![Local](/placeholder.svg)\n`
  const out = convertMdx(md, ctx)
  it("turns a linked remote image into a plain link", () => {
    expect(out.markdown).toContain("[Open in v0](https://v0.app/chat/api/open?url=x) (online)")
    expect(out.markdown).not.toContain("button.svg")
  })
  it("turns a bare remote image into alt text with the URL", () => {
    expect(out.markdown).toContain("_(image: Diagram, online: https://example.com/d.png)_")
  })
  it("turns site-relative images into alt text too (the site's public/ is not in this repo)", () => {
    expect(out.markdown).toContain("_(image: Local, online: https://ui.shadcn.com/placeholder.svg)_")
    expect(out.markdown).not.toContain("![")
  })
})
