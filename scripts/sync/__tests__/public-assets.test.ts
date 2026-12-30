import { describe, expect, it } from "vitest"
import { referencedPublicAssets } from "../public-assets"

describe("referencedPublicAssets", () => {
  it("finds root-relative asset literals and ignores our own placeholders and routes", () => {
    const code = [
      `<AvatarImage src="/avatars/shadcn.jpg" />`,
      `const img = { src: '/placeholder.svg' }`,
      `<img src="/placeholders/avatar.svg" />`,
      `<a href="/dashboard">x</a>`,
      `fetch("/api/chat")`,
    ].join("\n")
    expect(referencedPublicAssets(code)).toEqual(["avatars/shadcn.jpg", "placeholder.svg"])
  })
})
