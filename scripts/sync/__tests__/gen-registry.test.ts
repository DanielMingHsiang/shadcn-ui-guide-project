import { describe, expect, it } from "vitest"
import { buildRegistryJson, fetchMirroredFiles, MIRRORED_FILES, REGISTRY_PORT } from "../gen-registry"
import type { Manifest } from "../types"

// Spike (Task 16 Step 1, shadcn 4.24.1, Windows): relative registryDependencies resolve against the
// target's cwd and absolute Windows paths fail ("unknown scheme"), so items are SELF-CONTAINED:
// every file an item needs is inlined in its own JSON; registryDependencies stay empty.
const manifest = {
  blocks: [
    { name: "login-01", files: ["registry/blocks/login-01/page.tsx", "registry/blocks/login-01/components/login-form.tsx"], registryDependencies: ["button"] },
    { name: "dashboard-01", files: ["registry/blocks/dashboard-01/page.tsx", "registry/blocks/dashboard-01/data.json"], registryDependencies: [] },
  ],
} as unknown as Manifest

const localDeps: Record<string, string[]> = {
  "components/ui/dialog.tsx": ["components/ui/button.tsx", "lib/utils.ts"],
  "components/ui/button.tsx": ["lib/utils.ts"],
  "components/ui/sidebar.tsx": ["hooks/use-mobile.ts", "components/ui/button.tsx"],
  "hooks/use-mobile.ts": [],
  "lib/utils.ts": [],
  "registry/blocks/login-01/page.tsx": ["registry/blocks/login-01/components/login-form.tsx"],
  "registry/blocks/login-01/components/login-form.tsx": ["components/ui/button.tsx"],
  "registry/blocks/dashboard-01/page.tsx": [],
}
const fileDeps: Record<string, string[]> = {
  "components/ui/dialog.tsx": ["@base-ui/react", "lucide-react"],
  "components/ui/button.tsx": ["@base-ui/react", "class-variance-authority"],
  "lib/utils.ts": ["cn"],
  "registry/blocks/login-01/components/login-form.tsx": ["lucide-react"],
}

describe("buildRegistryJson (self-contained items)", () => {
  const reg = buildRegistryJson(manifest, ["button", "dialog", "sidebar"], ["hooks/use-mobile.ts", "lib/utils.ts"], localDeps, fileDeps)
  const item = (n: string) => reg.items.find((i) => i.name === n)!
  it("inlines transitive local files and has no registryDependencies", () => {
    expect(item("dialog").files).toEqual([
      { path: "components/ui/dialog.tsx", type: "registry:ui" },
      { path: "components/ui/button.tsx", type: "registry:ui" },
      { path: "lib/utils.ts", type: "registry:lib" },
    ])
    expect(item("dialog").registryDependencies).toEqual([])
  })
  it("unions npm dependencies across inlined files", () => {
    expect(item("dialog").dependencies).toEqual(["@base-ui/react", "class-variance-authority", "cn", "lucide-react"])
  })
  it("includes hooks a ui file needs", () => {
    expect(item("sidebar").files.map((f) => f.path)).toContain("hooks/use-mobile.ts")
    expect(item("use-mobile").type).toBe("registry:hook")
    expect(item("utils").type).toBe("registry:lib")
  })
  it("maps block files to targets and inlines the ui they use", () => {
    const b = item("login-01")
    expect(b.type).toBe("registry:block")
    expect(b.files).toContainEqual({ path: "registry/blocks/login-01/page.tsx", type: "registry:page", target: "app/login-01/page.tsx" })
    expect(b.files).toContainEqual({ path: "registry/blocks/login-01/components/login-form.tsx", type: "registry:component", target: "components/login-form.tsx" })
    expect(b.files).toContainEqual({ path: "components/ui/button.tsx", type: "registry:ui" })
    expect(b.dependencies).toEqual(["@base-ui/react", "class-variance-authority", "cn", "lucide-react"])
  })
  it("keeps files next to the page beside it", () => {
    expect(item("dashboard-01").files).toContainEqual({ path: "registry/blocks/dashboard-01/data.json", type: "registry:file", target: "app/dashboard-01/data.json" })
  })
  it("uses a port that does not collide with common npm mirrors (Verdaccio 4873)", () => {
    expect(REGISTRY_PORT).not.toBe(4873)
  })
  it("mirrors every upstream file the offline CLI reads from REGISTRY_URL (add + info)", () => {
    expect(MIRRORED_FILES).toEqual(expect.arrayContaining(["index.json", "colors/neutral.json"]))
  })
  it("fails the sync when any mirrored file cannot be fetched (offline add/info would break)", async () => {
    const fake = (async (url: string) => (url.endsWith("colors/stone.json") ? new Response("no", { status: 503 }) : new Response("{}"))) as typeof fetch
    await expect(fetchMirroredFiles(fake)).rejects.toThrow(/colors\/stone\.json/)
  })
  it("returns every mirrored file's JSON when all fetches succeed", async () => {
    const fake = (async () => new Response(JSON.stringify({ ok: true }))) as unknown as typeof fetch
    const got = await fetchMirroredFiles(fake)
    expect(Object.keys(got)).toEqual(MIRRORED_FILES)
  })
})
