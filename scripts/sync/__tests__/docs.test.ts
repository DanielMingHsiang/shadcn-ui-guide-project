import { describe, expect, it } from "vitest"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import { convertDocs } from "../docs"

const FIX = path.join(import.meta.dirname, "fixtures", "upstream")

describe("convertDocs", () => {
  it("builds items with referenced and unreferenced demos", () => {
    const docs = path.join(FIX, "apps/v4/content/docs/components/base")
    fs.mkdirSync(docs, { recursive: true })
    fs.writeFileSync(path.join(docs, "button.mdx"), `---\ntitle: Button\ndescription: A button.\n---\n\n## Outline\n\n<ComponentPreview name="button-outline" />\n`)
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "docs-"))
    const res = convertDocs(FIX, {
      outRoot: out,
      demoNames: ["button-outline", "button-extra", "chat-mini"],
      showcaseNames: ["button-example"],
      blocks: [{ name: "login-01", registryDependencies: ["button", "card"] }],
      only: ["button"],
      sections: [{ upstream: "components/base", dest: "components", kind: "item", itemKind: "component", demos: true }],
    })
    const button = res.items.find((i) => i.name === "button")!
    expect(button.demos).toEqual([
      { name: "button-outline", section: "Outline", path: "registry/examples/button-outline.tsx", referenced: true },
      { name: "button-extra", section: "", path: "registry/examples/button-extra.tsx", referenced: false },
    ])
    expect(button.showcase).toBe("registry/showcase/button-example.tsx")
    expect(button.blocks).toEqual(["login-01"])
    expect(button.uiFiles).toEqual(["components/ui/button.tsx"])
    expect(fs.readFileSync(path.join(out, "reference/components/button/docs.official.md"), "utf8")).toContain("Demo: `registry/examples/button-outline.tsx`")
  })
})
