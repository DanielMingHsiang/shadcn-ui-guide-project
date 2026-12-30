export type GateHit = { path: string; line: number; match: string }

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']@radix-ui\//
const AS_CHILD_ATTR = /<[A-Za-z][\w.]*(?:\s[^<>]*?)?\sasChild(?=[\s=/>])/
const ICON = /\bIconPlaceholder\b/
// Offline gate: next/font/google downloads fonts at build time.
const GOOGLE_FONTS = /["']next\/font\/google["']/
const ALLOWED = [
  /^reference\/guides\/radix-habits-to-avoid\.guide\.md$/,
  /^reference\/target-project-snippet\.md$/,
  /^reference\/official-skills\//,
  /^\.claude\/skills\//,
  /^reference\/changelog\//,
  /\.official\.md$/,
]
const GENERATED = [/^registry\//, /^components\/ui\//, /^components\/ui-rtl\//]

/** Lines to scan: whole file for code; only fenced code (minus ❌ lines) for Markdown. */
function scanLines(path: string, text: string): { n: number; line: string }[] {
  const lines = text.split("\n").map((line, i) => ({ n: i + 1, line }))
  if (!path.endsWith(".md")) return lines
  const out: { n: number; line: string }[] = []
  let inFence = false
  for (const l of lines) {
    if (/^\s*(```|~~~)/.test(l.line)) {
      inFence = !inFence
      continue
    }
    if (inFence && !l.line.includes("❌")) out.push(l)
  }
  return out
}

export function radixGate(files: { path: string; text: string }[]): { failures: GateHit[]; warnings: GateHit[] } {
  const failures: GateHit[] = []
  const warnings: GateHit[] = []
  for (const f of files) {
    if (ALLOWED.some((a) => a.test(f.path))) continue
    const generated = GENERATED.some((g) => g.test(f.path))
    for (const { n, line } of scanLines(f.path, f.text)) {
      if (IMPORT.test(line)) failures.push({ path: f.path, line: n, match: "@radix-ui/" })
      if (AS_CHILD_ATTR.test(line)) (generated ? warnings : failures).push({ path: f.path, line: n, match: "asChild" })
      if (ICON.test(line)) failures.push({ path: f.path, line: n, match: "IconPlaceholder" })
      if (GOOGLE_FONTS.test(line)) failures.push({ path: f.path, line: n, match: "next/font/google" })
    }
  }
  return { failures, warnings }
}
