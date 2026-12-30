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
