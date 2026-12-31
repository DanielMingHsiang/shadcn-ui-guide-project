import { describe, expect, it } from "vitest"
import { demoEntries } from "@/app/_site/demo-list"

describe("demoEntries", () => {
  it("keeps demos that were not imported as visible 'missing' entries instead of dropping them", () => {
    const entries = demoEntries([
      { name: "a-demo", section: "Basic", path: "registry/examples/a-demo.tsx", referenced: true },
      { name: "a-site-only", section: "Advanced", path: "", referenced: true },
    ])
    expect(entries).toEqual([
      { kind: "demo", key: "registry/examples/a-demo.tsx", section: "Basic", path: "registry/examples/a-demo.tsx", referenced: true },
      { kind: "missing", key: "missing:a-site-only", section: "Advanced", name: "a-site-only" },
    ])
  })
})
