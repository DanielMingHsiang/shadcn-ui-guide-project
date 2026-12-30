import { describe, expect, it } from "vitest"
import { rewriteImports } from "../rewrite-imports"

const r = (code: string, kind: Parameters<typeof rewriteImports>[1]["kind"] = "example") => rewriteImports(code, { kind })

describe("rewriteImports", () => {
  it("maps base-nova ui", () => {
    expect(r(`import { Button } from "@/styles/base-nova/ui/button"`).code).toBe(`import { Button } from "@/components/ui/button"`)
  })
  it("maps base-rhea ui with a note", () => {
    const out = r(`import { Bubble } from "@/styles/base-rhea/ui/bubble"`)
    expect(out.code).toContain(`"@/components/ui/bubble"`)
    expect(out.notes).toContain("style base-rhea → base-nova")
  })
  it("maps ui-rtl to the RTL component set", () => {
    expect(r(`import { Alert } from "@/styles/base-nova/ui-rtl/alert"`).code).toContain(`"@/components/ui-rtl/alert"`)
  })
  it("maps registry base ui/lib/hooks", () => {
    const out = r([
      `import { Button } from "@/registry/bases/base/ui/button"`,
      `import { cn } from "@/registry/bases/base/lib/utils"`,
      `import { useIsMobile } from "@/registry/bases/base/hooks/use-mobile"`,
    ].join("\n"), "showcase")
    expect(out.code).toContain(`"@/components/ui/button"`)
    expect(out.code).toContain(`"@/lib/utils"`)
    expect(out.code).toContain(`"@/hooks/use-mobile"`)
  })
  it("routes base components to support", () => {
    const out = r(`import { Example } from "@/registry/bases/base/components/example"`, "showcase")
    expect(out.code).toContain(`"@/registry/_support/components/example"`)
    expect(out.supportImports).toEqual(["@/registry/bases/base/components/example"])
  })
  it("maps new-york-v4 chart imports with note", () => {
    const out = r(`import { Card } from "@/registry/new-york-v4/ui/card"`, "chart")
    expect(out.code).toContain(`"@/components/ui/card"`)
    expect(out.notes).toContain("adapted from new-york-v4")
  })
  it("maps sibling example imports", () => {
    expect(r(`import { X } from "@/examples/base/button-demo"`).code).toContain(`"@/registry/examples/button-demo"`)
  })
  it("routes site-internal components and lib to support", () => {
    const out = r(`import { Markdown } from "@/components/markdown"\nimport { createChat } from "@/lib/ai"`)
    expect(out.code).toContain(`"@/registry/_support/components/markdown"`)
    expect(out.code).toContain(`"@/registry/_support/lib/ai"`)
    expect(out.supportImports.sort()).toEqual(["@/components/markdown", "@/lib/ai"])
  })
  it("keeps lib/utils and hooks/use-mobile", () => {
    const code = `import { cn } from "@/lib/utils"\nimport { useIsMobile } from "@/hooks/use-mobile"`
    expect(r(code).code).toBe(code)
  })
  it("maps block-internal imports", () => {
    expect(r(`import { LoginForm } from "@/registry/bases/base/blocks/login-03/components/login-form"`, "block").code).toContain(`"@/registry/blocks/login-03/components/login-form"`)
  })
  it("keeps @/components/ui paths", () => {
    const out = r(`import { Button } from "@/components/ui/button"`)
    expect(out.code).toContain(`"@/components/ui/button"`)
    expect(out.supportImports).toEqual([])
  })
  it("reports site-only specifiers as unresolved", () => {
    const out = r(`import { fonts } from "@/app/(create)/lib/fonts"\nimport { X } from "@/registry/icons/__tabler__"\nimport { s } from "@/registry/styles"`, "block")
    expect(out.unresolved).toEqual(["@/app/(create)/lib/fonts", "@/registry/icons/__tabler__", "@/registry/styles"])
  })
  it("handles dynamic import and export-from", () => {
    const out = r(`const m = import("@/styles/base-nova/ui/card")\nexport { Card } from "@/styles/base-nova/ui/card"`)
    expect(out.code.match(/@\/components\/ui\/card/g)?.length).toBe(2)
  })
  it("maps the site lucide barrel to lucide-react", () => {
    const out = r(`import { ChevronDownIcon } from "@/registry/icons/__lucide__"`)
    expect(out.code).toBe(`import { ChevronDownIcon } from "lucide-react"`)
    expect(out.unresolved).toEqual([])
  })
})
