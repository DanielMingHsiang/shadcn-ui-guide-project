import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { scanPackages, missingPackages } from "../deps-scan"

describe("scanPackages", () => {
  it("collects bare and scoped package names, ignoring aliases, relatives and node builtins", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "deps-"))
    const f = path.join(dir, "a.tsx")
    fs.writeFileSync(f, [
      `import * as React from "react"`,
      `import { useChat } from "@ai-sdk/react"`,
      `import type { UIMessage } from "ai"`,
      `import { Pie } from "recharts/types/polar/Pie"`,
      `import { Button } from "@/components/ui/button"`,
      `import x from "./x"`,
      `import fs from "node:fs"`,
      `const m = await import("date-fns/locale")`,
      `export function A() { return <Input id="time-from" type="time" /> }`,
      `const s = "import x from 'not-a-real-import'"`,
    ].join("\n"))
    expect(scanPackages([f])).toEqual(["@ai-sdk/react", "ai", "date-fns", "react", "recharts"])
  })
  it("missingPackages filters installed ones", () => {
    expect(missingPackages(["react", "ai"], { dependencies: { react: "19.0.0" } })).toEqual(["ai"])
  })
})

import { upstreamInstallSpecs } from "../deps-scan"

describe("upstreamInstallSpecs", () => {
  const upstream = { zod: "^3.25.76", "@formisch/react": "^0.4.4", motion: "^12.12.1", "date-fns": "^4.1.0", ai: "7.0.0-canary.159" }
  it("installs missing packages at the upstream range", () => {
    expect(upstreamInstallSpecs(["zod", "left-pad"], upstream, {})).toEqual(["left-pad", "zod@^3.25.76"])
  })
  it("realigns installed packages whose major (or 0.x minor) differs from upstream", () => {
    expect(upstreamInstallSpecs(["zod", "@formisch/react", "motion", "date-fns"], upstream, { zod: "4.6.7", "@formisch/react": "1.2.0", motion: "12.40.0", "date-fns": "4.4.0" }))
      .toEqual(["@formisch/react@^0.4.4", "zod@^3.25.76"])
  })
  it("leaves non-caret upstream specs (e.g. canary pins) alone when installed", () => {
    expect(upstreamInstallSpecs(["ai"], upstream, { ai: "7.1.23" })).toEqual([])
  })
})

describe("upstreamInstallSpecs keep-list", () => {
  it("never realigns packages the CLI-installed components/ui depend on", () => {
    const upstream = { "react-day-picker": "^9.7.0", cn: "^0.2.2", zod: "^3.25.76" }
    const installed = { "react-day-picker": "10.0.3", cn: "0.5.2", zod: "4.6.7" }
    expect(upstreamInstallSpecs(["react-day-picker", "cn", "zod"], upstream, installed, new Set(["react-day-picker", "cn"]))).toEqual(["zod@^3.25.76"])
  })
})
