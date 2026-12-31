import { describe, expect, it } from "vitest"
import { radixGate } from "../radix-gate"

describe("radixGate", () => {
  it("fails authored code with Radix patterns", () => {
    const { failures } = radixGate([{ path: "reference/components/x/snippets/a.tsx", text: `import * as D from "@radix-ui/react-dialog"\n<Button asChild>\n<IconPlaceholder lucide="X" />` }])
    expect(failures.map((h) => h.match)).toEqual(["@radix-ui/", "asChild", "IconPlaceholder"])
  })
  it("ignores asChild inside strings and attribute values", () => {
    const { failures, warnings } = radixGate([{ path: "app/page.tsx", text: `<Item title="asChild" />\nconst t = "Rename asChild to render"` }])
    expect(failures).toEqual([])
    expect(warnings).toEqual([])
  })
  it("only warns for generated upstream code, except imports and IconPlaceholder", () => {
    const { failures, warnings } = radixGate([{ path: "registry/examples/x.tsx", text: `<Slot asChild>\nimport { X } from "@radix-ui/react-slot"` }])
    expect(warnings.map((h) => h.match)).toEqual(["asChild"])
    expect(failures.map((h) => h.match)).toEqual(["@radix-ui/"])
  })
  it("scans only code fences in markdown and skips lines marked with ❌", () => {
    const md = "Never use `asChild` here.\n\n```tsx\n<DialogTrigger asChild> // ❌\n<DialogTrigger render={<Button />}>\n```\n\n```tsx\n<PopoverTrigger asChild>\n```"
    const { failures } = radixGate([{ path: "reference/components/dialog/AI-GUIDE.md", text: md }])
    expect(failures).toEqual([{ path: "reference/components/dialog/AI-GUIDE.md", line: 9, match: "asChild" }])
  })
  it("allows designated files entirely", () => {
    for (const path of ["reference/guides/radix-habits-to-avoid.guide.md", "reference/target-project-snippet.md", "reference/components/x/docs.official.md", ".claude/skills/shadcn/rules/base-vs-radix.md"]) {
      expect(radixGate([{ path, text: "```tsx\n<X asChild>\n```" }]).failures).toEqual([])
    }
  })
  it("fails any code (generated included) that loads Google Fonts — breaks offline builds", () => {
    const { failures } = radixGate([{ path: "registry/examples/x.tsx", text: `import { Vazirmatn } from "next/font/google"` }])
    expect(failures.map((h) => h.match)).toEqual(["next/font/google"])
  })
  it("fails Google Fonts CDN links and auto-loading remote assets anywhere in code", () => {
    const { failures } = radixGate([
      { path: "templates/starter-vite/index.html", text: `<link href="https://fonts.googleapis.com/css2?family=Inter" rel="stylesheet">` },
      { path: "app/x.css", text: `@import url("https://fonts.gstatic.com/s/inter.woff2");` },
      { path: "registry/examples/y.tsx", text: `<img src="https://images.pexels.com/p.jpg" />` },
    ])
    expect(failures.map((h) => h.match)).toEqual(["google-fonts-cdn", "google-fonts-cdn", "remote-asset"])
  })
  it("allows plain links to the web (href) — they do not load anything", () => {
    expect(radixGate([{ path: "registry/examples/z.tsx", text: `<a href="https://github.com/shadcn-ui/ui">GitHub</a>` }]).failures).toEqual([])
  })
})
