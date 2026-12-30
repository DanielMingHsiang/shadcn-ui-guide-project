import { describe, expect, it } from "vitest"
import { extractApi, renderApiMd } from "../gen-api"
import { fromRoot } from "../../lib/paths"

describe("extractApi(button)", () => {
  const api = extractApi(fromRoot("components", "ui", "button.tsx"))
  it("finds exports and cva variants", () => {
    expect(api.exports).toEqual(expect.arrayContaining(["Button", "buttonVariants"]))
    expect(api.variants.buttonVariants.variant).toEqual(expect.arrayContaining(["default", "outline", "ghost", "destructive", "link", "secondary"]))
    expect(api.variants.buttonVariants.size).toEqual(expect.arrayContaining(["default", "sm", "lg", "icon"]))
    expect(api.defaultVariants.buttonVariants).toEqual({ variant: "default", size: "default" })
  })
  it("finds the Base UI primitive", () => {
    expect(api.primitives).toEqual([{ module: "@base-ui/react/button", docsUrl: "https://base-ui.com/react/components/button" }])
  })
  it("classifies props", () => {
    expect(api.props.Button.own).toEqual(expect.arrayContaining(["variant", "size"]))
    expect(api.props.Button.baseUi).toEqual(expect.arrayContaining(["render", "className"]))
    expect(api.props.Button.dom.length).toBeGreaterThan(10)
    expect(api.props.Button.dom).toEqual(expect.arrayContaining(["onClick", "disabled"]))
  })
  it("renders markdown", () => {
    const md = renderApiMd("button", [api])
    expect(md).toContain("# Button — API (generated)")
    expect(md).toContain("| variant | default, outline")
    expect(md).toContain("`render`")
  })
})
