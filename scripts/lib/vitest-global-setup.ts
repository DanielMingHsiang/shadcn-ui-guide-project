import fs from "node:fs"
import os from "node:os"
import path from "node:path"

/**
 * Give the whole test run one private temp root (tests call os.tmpdir(), which reads these env vars)
 * and delete it afterwards, so unit tests never leave hundreds of folders in the system temp dir.
 */
export default function setup() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-ref-tests-"))
  const saved = { TMP: process.env.TMP, TEMP: process.env.TEMP, TMPDIR: process.env.TMPDIR }
  process.env.TMP = process.env.TEMP = process.env.TMPDIR = root
  return () => {
    for (const [k, v] of Object.entries(saved)) {
      if (v === undefined) delete process.env[k]
      else process.env[k] = v
    }
    fs.rmSync(root, { recursive: true, force: true })
  }
}
