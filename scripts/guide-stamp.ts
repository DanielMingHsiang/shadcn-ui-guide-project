import { fromRoot, readText } from "./lib/paths"
import { guideInputs, writeStamp } from "./sync/guide-stamps"
import { itemKey, type Manifest } from "./sync/types"

const key = process.argv[2]
if (!key) {
  console.error("usage: npm run guide:stamp -- <item key>   (e.g. dialog, ai-elements/message)")
  process.exit(1)
}
const manifest: Manifest = JSON.parse(readText(fromRoot("reference", "manifest.json")))
const item = manifest.items.find((i) => itemKey(i) === key)
if (!item) {
  console.error(`unknown item key: ${key}`)
  process.exit(1)
}
const inputs = guideInputs(item)
writeStamp(key, inputs)
console.log(`stamped ${key} with ${inputs.length} inputs`)
