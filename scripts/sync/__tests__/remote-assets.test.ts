import { describe, expect, it } from "vitest"
import { rewriteRemoteAssets } from "../remote-assets"

describe("rewriteRemoteAssets", () => {
  it("maps avatar hosts to the local avatar placeholder", () => {
    const out = rewriteRemoteAssets(`<AvatarImage src="https://github.com/shadcn.png" />\n<Image src="https://avatar.vercel.sh/Project" />`)
    expect(out.code).toBe(`<AvatarImage src="/placeholders/avatar.svg" />\n<Image src="/placeholders/avatar.svg" />`)
    expect(out.count).toBe(2)
  })
  it("maps unsplash photos (with query strings) to the local image placeholder", () => {
    const out = rewriteRemoteAssets(`const a = { src: "https://images.unsplash.com/photo-1?w=800&q=80" }`)
    expect(out.code).toBe(`const a = { src: "/placeholders/image.svg" }`)
  })
  it("leaves other URLs (links, docs) untouched", () => {
    const code = `<a href="https://github.com/shadcn-ui/ui">GitHub</a>`
    expect(rewriteRemoteAssets(code)).toEqual({ code, count: 0 })
  })
})
