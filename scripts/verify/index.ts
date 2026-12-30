import { execFileSync } from "node:child_process"
import { radixGate } from "./radix-gate"
import { runConsistency } from "./consistency"
import { runStarters } from "./starters"
import { fromRoot, listFiles, readText, rel } from "../lib/paths"

const flag = (n: string) => process.argv.includes(`--${n}`)
const sh = (cmd: string, args: string[], env: Record<string, string> = {}) =>
  execFileSync(cmd, args, { stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, ...env } })

function step(name: string, fn: () => void) {
  console.log(`\n=== ${name}`)
  fn()
}

step("unit tests", () => sh("npx", ["vitest", "run"]))
step("typecheck", () => sh("npx", ["tsc", "--noEmit"]))
step("radix gate", () => {
  const files = [
    ...listFiles(fromRoot("registry")), ...listFiles(fromRoot("components")), ...listFiles(fromRoot("app")),
    ...listFiles(fromRoot("reference"), (f) => /\.(md|tsx|ts)$/.test(f)), ...listFiles(fromRoot("templates"), (f) => !f.includes("node_modules")),
  ].map((f) => ({ path: rel(f), text: readText(f) }))
  const { failures, warnings } = radixGate(files)
  for (const h of warnings) console.warn(`warning ${h.path}:${h.line} ${h.match}`)
  for (const h of failures) console.error(`${h.path}:${h.line} ${h.match}`)
  if (failures.length) throw new Error(`radix gate: ${failures.length} failures`)
})
step("consistency", () => {
  const problems = runConsistency()
  for (const p of problems) console.error(p)
  if (problems.length) throw new Error(`consistency: ${problems.length} problems`)
})
step("build", () => sh("npm", ["run", "build"], { NEXT_TELEMETRY_DISABLED: "1" }))
if (!flag("no-browser")) step("playwright", () => sh("npx", ["playwright", "test"], flag("screenshots") ? { VERIFY_SCREENSHOTS: "1" } : {}))
if (!flag("skip-starters")) {
  console.log("\n=== starters")
  await runStarters()
}
console.log("\nverify: all steps passed")
