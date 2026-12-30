import { describe, expect, it } from "vitest"
import { rewriteIconPlaceholders } from "../icon-placeholder"

const SRC = `import { Button } from "@/components/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

export function A() {
  return (
    <Button>
      <IconPlaceholder
        lucide="ArrowRightIcon"
        tabler="IconArrowRight"
        hugeicons="ArrowRight02Icon"
        phosphor="ArrowRightIcon"
        remixicon="RiArrowRightLine"
        data-icon="inline-end"
      />
      <IconPlaceholder lucide="PlusIcon" tabler="IconPlus" className="size-4" />
    </Button>
  )
}
`

describe("rewriteIconPlaceholders", () => {
  it("replaces placeholders with lucide components and keeps other props", () => {
    const out = rewriteIconPlaceholders(SRC)
    expect(out.code).toContain(`<ArrowRightIcon data-icon="inline-end" />`)
    expect(out.code).toContain(`<PlusIcon className="size-4" />`)
    expect(out.code).not.toContain("IconPlaceholder")
    expect(out.code).toContain(`import { ArrowRightIcon, PlusIcon } from "lucide-react"`)
    expect(out.icons).toEqual(["ArrowRightIcon", "PlusIcon"])
    expect(out.unresolved).toBe(0)
  })
  it("merges into an existing lucide import", () => {
    const out = rewriteIconPlaceholders(`import { XIcon } from "lucide-react"\n` + SRC)
    expect(out.code).toContain(`import { ArrowRightIcon, PlusIcon, XIcon } from "lucide-react"`)
    expect(out.code.match(/from "lucide-react"/g)?.length).toBe(1)
  })
  it("counts placeholders without lucide name", () => {
    const out = rewriteIconPlaceholders(`import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"\nconst a = <IconPlaceholder tabler="IconX" />`)
    expect(out.unresolved).toBe(1)
  })
  it("is a no-op without placeholders", () => {
    const code = `export const a = 1\n`
    expect(rewriteIconPlaceholders(code)).toEqual({ code, icons: [], unresolved: 0 })
  })
})
