import fs from "node:fs"
import os from "node:os"
import path from "node:path"

/** Create a temp dir, run `fn`, always remove it afterwards. */
export async function withTempDir<T>(prefix: string, fn: (dir: string) => Promise<T> | T): Promise<T> {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), prefix))
  try {
    return await fn(dir)
  } finally {
    fs.rmSync(dir, { recursive: true, force: true })
  }
}

/** Remove directories in `parent` named `<prefix>*`, except `keep`. Used to drop stale upstream clones. */
export function pruneDirs(parent: string, prefix: string, keep?: string): void {
  if (!fs.existsSync(parent)) return
  for (const name of fs.readdirSync(parent)) {
    const full = path.join(parent, name)
    if (!name.startsWith(prefix) || (keep && path.resolve(full) === path.resolve(keep))) continue
    if (fs.lstatSync(full).isDirectory()) fs.rmSync(full, { recursive: true, force: true })
  }
}
