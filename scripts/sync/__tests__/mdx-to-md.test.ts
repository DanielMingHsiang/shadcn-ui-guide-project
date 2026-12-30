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
