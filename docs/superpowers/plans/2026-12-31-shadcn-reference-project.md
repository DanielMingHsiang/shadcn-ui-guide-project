# shadcn/ui Reference Project Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn this Next.js + shadcn/ui (Base UI, base-nova) scaffold into an offline-portable reference repo that AI agents read to build new Next.js/Vite projects: all official Base UI docs/demos/blocks/skills imported by a deterministic sync pipeline, generated API/examples/deps files, a local offline shadcn registry, starters, authored AI guides, a minimal verification website, and an update SOP.

**Architecture:** A TypeScript sync pipeline (`scripts/sync/`, run with `tsx`) sparse-clones `shadcn-ui/ui` at a pinned commit, rewrites imports, converts MDX to Markdown, installs ui items with the pinned local `shadcn` CLI, and generates indexes, manifests, and the local registry. Generated paths are never hand-edited; authored content (guides, snippets, overrides, starters, root docs) lives beside them. A Next.js App Router site renders every demo from a generated demo map, and `scripts/verify/` runs typecheck, build, consistency checks, a Radix-pattern gate, Playwright checks, and starter builds.

**Tech Stack:** Node 22, Next.js 16.5.3, React 19, TypeScript 5, Tailwind CSS 4, `@base-ui/react`, shadcn CLI 4.24.1 (pinned devDependency), `tsx`, `vitest`, `@playwright/test`, `react-markdown` + `remark-gfm`, `gray-matter`, `@fontsource-variable/geist` + `@fontsource-variable/geist-mono`.

**Spec:** `docs/superpowers/specs/2026-12-30-shadcn-reference-project-design.md` (rev 5). Executors read the spec section cited in each task.

## Global Constraints

- Base UI only. No `asChild`, no `@radix-ui/*` imports, no `IconPlaceholder` in generated or authored code (spec §8 step 5).
- Component style `base-nova` only; `components.json` stays `"style": "base-nova"`, `"iconLibrary": "lucide"`.
- Agent tool: Claude Code only. Entry `CLAUDE.md` = `@AGENTS.md`; skills under `.claude/skills/`.
- Authored docs in English, except `README.md` and `UPDATE-SOP.md` prose in Traditional Chinese (commands in English).
- No absolute paths in scripts or docs; temp work goes to `os.tmpdir()`.
- Offline-safe at build and runtime: no `next/font/google`, no remote images, no runtime fetches. Only `npm run sync` and Playwright browser download may use the network.
- Exact dependency versions (`--save-exact`); `package-lock.json` committed; `.nvmrc` = `22`; `engines.node` = `>=22`.
- The shadcn CLI is invoked as `npx shadcn` (resolves the pinned local dependency `shadcn@4.24.1`; it is a runtime dependency because `app/globals.css` imports `shadcn/tailwind.css`), never `shadcn@latest`, inside scripts.
- Generated outputs contain no timestamps or machine-specific data (spec §1 criterion 6). All sorting uses `cmp` from `scripts/lib/sort.ts` (never `localeCompare` or bare `.sort()` on strings that reach output); every module that calls `cmp` imports it (`import { cmp } from "../lib/sort"` from `scripts/sync/*` and `scripts/verify/*`, `"./sort"` inside `scripts/lib`).
- Sync writes only generated paths (spec §4 ownership rule). Generated paths are ignored by ESLint/Prettier but gated by `tsc` and `next build`.
- Local git only. Never push. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Next.js code follows `node_modules/next/dist/docs/` (e.g. page `params` is a `Promise`).

## Review Focus

1. **Offline build of starters and site** — a reasonable user copies a starter into an air-gapped machine with only an npm mirror and runs `npm run build`; it must succeed (no Google Fonts, no remote assets). Pinned by Task 15 Step 4 (remote-asset grep on starters), Task 17 Step 7 (build with `NEXT_TELEMETRY_DISABLED=1`) and Task 3 Step 6 (site layout uses `@fontsource-variable`).
2. **Re-running sync on an unchanged commit** — expected: `git status` clean except §5.1 exceptions. Pinned by Task 13 Step 5 (idempotency test) and Task 24 Step 4.
3. **Upstream demo that cannot be imported or rendered** (site-internal import with no file, render error) — expected: listed in `SYNC-REPORT.md`, site still builds, page shows a "not rendered" notice. Pinned by Task 7 Step 1 test `reports unresolved site-internal import` and Task 14 Step 2 (`DemoBoundary`).
4. **Target-project agent overwriting a customized ui file** — expected: the snippet rule forbids it and the Q&A test checks the answer. Pinned by Task 23 (snippet rule text) and Task 24 Step 2 (Q&A question 5).
5. **Windows path separators in generated files** — the repo is built on Windows and consumed elsewhere; generated Markdown/JSON must use `/`. Pinned by Task 2 helper `toPosix` and its test, and Task 7 Step 1 test `emits posix paths`.

---

## File Structure

```
scripts/
  lib/
    paths.ts            repo-root resolution, toPosix, readText/writeText (LF, trailing newline)
    hash.ts             sha256 of normalized text
    tokens.ts           approxTokens(text)
  sync/
    config.ts           source map: upstream repo, sparse paths, doc sections, exclusions, code sources
    fetch-upstream.ts   sparse shallow clone at commit → { dir, commit }
    rewrite-imports.ts  §5.2 import rewrites → { code, supportImports, notes }
    icon-placeholder.ts IconPlaceholder → lucide rewrite
    mdx-to-md.ts        MDX → Markdown + DemoRef[] + unconverted[]
    import-code.ts      copy examples/showcase/blocks/charts/support with rewrites, overrides
    overrides.ts        apply scripts/sync/overrides/** with stale detection
    ui-install.ts       parse upstream ui item names; run `npx shadcn add`; reconcile
    deps-scan.ts        bare-import scan → npm packages; install missing
    gen-api.ts          api.md from ui source (cva variants, exports, props via TS checker)
    gen-item-files.ts   examples.md, deps.md per item
    gen-indexes.ts      INDEX.md, llms.txt, blocks/charts INDEX, demo map, route index
    gen-manifest.ts     manifest.json, VERSIONS.md, tokens.md
    gen-registry.ts     registry.json for local offline registry; runs `npx shadcn build`
    report.ts           SYNC-REPORT.md
    guide-stamps.ts     read/write reference/guide-stamps.json; flag stale guides
    index.ts            orchestrator (CLI: --commit, --only, --release, --skip-install)
    overrides/          authored replacement files (e.g. charts using Select)
    __tests__/          vitest unit tests + fixtures
  verify/
    index.ts            runs steps; flags --no-browser, --screenshots, --skip-starters
    consistency.ts      guide sections per tier, paths, props, index ↔ filesystem
    radix-gate.ts       forbidden patterns scan
    starters.ts         install + build starters; local-registry install smoke
    qa.md               6–8 fixed Q&A questions with expected key points
    console-allowlist.json
    e2e/render.spec.ts  every route renders, no console errors, demos non-empty
    e2e/overlay.spec.ts overlay open/Escape-close smoke
  guide-stamp.ts        CLI: stamp an item's guide inputs after authoring
app/
  layout.tsx            fonts via @fontsource-variable, ThemeProvider, TooltipProvider
  page.tsx              categorized index
  _generated/demos.ts   generated: demo name → () => import(...)
  _generated/routes.json generated
  _site/                site components (DemoPreview, SourceView, ItemTabs, Markdown, DemoBoundary)
  components/[name]/page.tsx
  ai-elements/[name]/page.tsx
  blocks/[name]/page.tsx
  charts/[name]/page.tsx
  guides/[...path]/page.tsx
registry/               generated: examples/ showcase/ blocks/ charts/ _support/
reference/              see spec §4
templates/starter-next/ templates/starter-vite/
.claude/skills/shadcn/  generated (vendored)
public/r/               generated local registry
registry.json           generated
AGENTS.md CLAUDE.md README.md UPDATE-SOP.md CHANGELOG.md .nvmrc
```

Shared types (defined in Task 4, `scripts/sync/types.ts`, used everywhere):

```ts
export type ItemKind = "component" | "ai-element" | "ui-only"
export interface DemoRef {
  name: string          // e.g. "button-outline"
  section: string       // nearest heading text, "" if none
  path: string          // posix repo path, e.g. "registry/examples/button-outline.tsx"
  referenced: boolean   // true if referenced by a doc page
}
export interface Item {
  name: string
  kind: ItemKind
  title: string
  description: string
  docPath: string | null          // reference/components/<name>/docs.official.md
  demos: DemoRef[]
  showcase: string | null         // registry/showcase/<name>-example.tsx
  blocks: string[]                // block names using this item
  uiFiles: string[]               // components/ui/*.tsx this item installs/composes
  npmDeps: string[]
  adapted: boolean                // true for charts / rhea-substituted previews
}
/** Stable identity: components use their name, AI Elements are prefixed (both have a `message`). */
export function itemKey(i: { kind: ItemKind; name: string }): string {
  return i.kind === "ai-element" ? `ai-elements/${i.name}` : i.name
}
export interface Manifest {
  release: string
  upstream: { repo: string; commit: string }
  cli: string
  items: Item[]
  blocks: { name: string; files: string[]; registryDependencies: string[] }[]
  charts: { name: string; path: string; adapted: true }[]
  guides: { path: string; title: string; demos: DemoRef[] }[]
  changelog: { path: string; title: string }[]
  hashes: Record<string, string>   // posix path → sha256 for every generated file
  packages: string[]               // npm packages imported by generated code
  only: string[] | null            // --only subset used for this sync, or null for a full sync
  excluded: string[]
  // Comparison point for the report: the last sync at a DIFFERENT upstream commit.
  // Re-syncing the same commit keeps the same baseline, so SYNC-REPORT.md is stable.
  baseline: { commit: string; hashes: Record<string, string>; packages: string[] } | null
}
export interface SyncReport {
  added: string[]; removed: string[]; changed: string[]
  excluded: string[]
  unresolvedImports: { file: string; specifier: string }[]
  unconvertedMdx: { file: string; line: number; text: string }[]
  rewrites: { file: string; note: string }[]
  overrides: { file: string; status: "applied" | "stale" }[]
  quarantined: { file: string; reason: string }[]
  newPackages: string[]
  uiMismatch: { missingLocally: string[]; extraLocally: string[] }
  uiFileless: string[]          // upstream registry:ui entries with no files (e.g. "form"); not installable
  uiDrift: string[]
  staleGuides: { item: string; changedInputs: string[] }[]
}
```

---

## Phase P0 — Baseline

### Task 1: Baseline commit and tooling

**Files:**
- Modify: `package.json`, `.gitignore`, `.prettierignore`, `eslint.config.mjs`, `tsconfig.json`
- Create: `.nvmrc`, `vitest.config.ts`

**Interfaces:** Produces npm scripts `sync`, `verify`, `test`, `guide:stamp` used by all later tasks.

- [ ] **Step 1: Commit the current scaffold untouched**

```bash
git add -A
git commit -m "chore: baseline scaffold with all shadcn base-nova components

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 2: Install tooling with exact versions**

```bash
npm install --save-exact shadcn@4.24.1   # already a runtime dependency; this pins it
npm install --save-exact -D tsx vitest @playwright/test gray-matter react-markdown remark-gfm
npm install --save-exact @fontsource-variable/geist @fontsource-variable/geist-mono
```

- [ ] **Step 3: Convert remaining caret ranges to exact installed versions**

Run this once (Node one-off, not committed):

```bash
node -e "const fs=require('fs');const p=JSON.parse(fs.readFileSync('package.json','utf8'));for(const k of ['dependencies','devDependencies'])for(const n of Object.keys(p[k]||{})){const v=JSON.parse(fs.readFileSync('node_modules/'+n+'/package.json','utf8')).version;p[k][n]=v}fs.writeFileSync('package.json',JSON.stringify(p,null,2)+'\n')"
npm install
```

Expected: `package.json` has no `^`/`~`; `npm install` reports no changes needed beyond lock rewrite.

- [ ] **Step 4: Add scripts, engines, `.nvmrc`, vitest config**

In `package.json` add:

```json
"engines": { "node": ">=22" },
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "lint": "eslint",
  "format": "prettier --write \"**/*.{ts,tsx}\"",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "sync": "tsx scripts/sync/index.ts",
  "verify": "tsx scripts/verify/index.ts",
  "guide:stamp": "tsx scripts/guide-stamp.ts"
}
```

`.nvmrc`:

```
22
```

`vitest.config.ts`:

```ts
import { defineConfig } from "vitest/config"
import path from "node:path"

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname) } },
  test: { include: ["scripts/**/__tests__/**/*.test.ts"], environment: "node" },
})
```

- [ ] **Step 5: Ignore generated and transient paths**

Append to `.gitignore`:

```
# verification output
/.verify/
/test-results/
/playwright-report/
```

`.prettierignore` (append):

```
registry/
reference/**/*.official.md
reference/changelog/
reference/official-skills/
.claude/skills/shadcn/
public/r/
registry.json
components/ui/
templates/**/node_modules/
```

In `eslint.config.mjs`, add to the exported config array an ignore entry:

```js
{ ignores: ["registry/**", "components/ui/**", "public/r/**", ".claude/**", "templates/**", ".verify/**"] },
```

In `tsconfig.json`, add `"exclude": ["node_modules", "templates", ".verify", "scripts/**/__tests__/fixtures"]` (fixtures import upstream-only paths on purpose).

- [ ] **Step 6: Verify and commit**

Run: `npx tsc --noEmit && npx vitest run --passWithNoTests && npm run build`
Expected: all exit 0.

```bash
git add -A
git commit -m "chore: pin exact versions, add sync/verify tooling

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase P1 — Infrastructure

### Task 2: Path, hash, token helpers

**Files:**
- Create: `scripts/lib/paths.ts`, `scripts/lib/hash.ts`, `scripts/lib/tokens.ts`, `scripts/lib/sort.ts`
- Test: `scripts/lib/__tests__/lib.test.ts`

**Interfaces:**
- Produces:
  - `repoRoot(): string` — absolute repo root (dir containing `package.json`, walking up from `import.meta.dirname`).
  - `toPosix(p: string): string`
  - `rel(abs: string): string` — posix path relative to repo root.
  - `readText(p: string): string` — UTF-8, CRLF→LF.
  - `writeText(p: string, content: string): void` — mkdir -p, LF, exactly one trailing newline.
  - `sha256(text: string): string` — hex of LF-normalized text.
  - `approxTokens(text: string): number` — `Math.ceil(text.length / 4)`.
  - `cmp(a: string, b: string): number` — locale-independent code-unit comparison; the only comparator used for sorting anywhere in `scripts/` (determinism).

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { toPosix, writeText, readText, rel, repoRoot } from "../paths"
import { sha256 } from "../hash"
import { approxTokens } from "../tokens"
import { cmp } from "../sort"

describe("paths", () => {
  it("toPosix converts backslashes", () => {
    expect(toPosix("a\\b\\c.tsx")).toBe("a/b/c.tsx")
  })
  it("rel is posix and relative to repo root", () => {
    expect(rel(path.join(repoRoot(), "registry", "x.tsx"))).toBe("registry/x.tsx")
  })
  it("writeText normalizes newlines and trailing newline", () => {
    const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "t-")), "d", "f.md")
    writeText(f, "a\r\nb\n\n\n")
    expect(fs.readFileSync(f, "utf8")).toBe("a\nb\n")
    expect(readText(f)).toBe("a\nb\n")
  })
})

describe("hash/tokens", () => {
  it("sha256 ignores CRLF vs LF", () => {
    expect(sha256("a\r\nb")).toBe(sha256("a\nb"))
  })
  it("approxTokens", () => {
    expect(approxTokens("12345678")).toBe(2)
  })
  it("cmp is locale independent", () => {
    expect(["b", "B", "a", "_x"].sort(cmp)).toEqual(["B", "_x", "a", "b"])
  })
})
```

- [ ] **Step 2: Run to see failure**

Run: `npx vitest run scripts/lib`
Expected: FAIL (modules not found).

- [ ] **Step 3: Implement**

`scripts/lib/paths.ts`:

```ts
import fs from "node:fs"
import path from "node:path"

let cachedRoot: string | null = null

export function repoRoot(): string {
  if (cachedRoot) return cachedRoot
  let dir = import.meta.dirname
  while (!fs.existsSync(path.join(dir, "package.json")) || !fs.existsSync(path.join(dir, "components.json"))) {
    const parent = path.dirname(dir)
    if (parent === dir) throw new Error("repo root not found")
    dir = parent
  }
  cachedRoot = dir
  return dir
}

export function toPosix(p: string): string {
  return p.replace(/\\/g, "/")
}

export function rel(abs: string): string {
  return toPosix(path.relative(repoRoot(), abs))
}

export function fromRoot(...segments: string[]): string {
  return path.join(repoRoot(), ...segments)
}

export function readText(p: string): string {
  return fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n")
}

export function writeText(p: string, content: string): void {
  fs.mkdirSync(path.dirname(p), { recursive: true })
  const normalized = content.replace(/\r\n/g, "\n").replace(/\n*$/, "\n")
  fs.writeFileSync(p, normalized, "utf8")
}

export function listFiles(dir: string, filter: (f: string) => boolean = () => true): string[] {
  if (!fs.existsSync(dir)) return []
  const out: string[] = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) out.push(...listFiles(full, filter))
    else if (filter(full)) out.push(full)
  }
  return out.sort()
}
```

`scripts/lib/hash.ts`:

```ts
import crypto from "node:crypto"

export function sha256(text: string): string {
  return crypto.createHash("sha256").update(text.replace(/\r\n/g, "\n")).digest("hex")
}
```

`scripts/lib/tokens.ts`:

```ts
export function approxTokens(text: string): number {
  return Math.ceil(text.length / 4)
}
```

`scripts/lib/sort.ts`:

```ts
export function cmp(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}
```

`listFiles` in `paths.ts` must use it: replace `return out.sort()` with `return out.sort(cmp)` and add `import { cmp } from "./sort"`.

- [ ] **Step 4: Run tests**

Run: `npx vitest run scripts/lib`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/lib vitest.config.ts
git commit -m "feat(sync): path/hash/token helpers

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 3: Offline-safe site layout

**Files:**
- Modify: `app/layout.tsx`, `app/globals.css`

**Interfaces:** Produces the root layout every page renders in (ThemeProvider + TooltipProvider).

- [ ] **Step 1: Replace Google fonts with fontsource**

`app/layout.tsx`:

```tsx
import "@fontsource-variable/geist"
import "@fontsource-variable/geist-mono"
import "./globals.css"

import { ThemeProvider } from "@/components/theme-provider"
import { TooltipProvider } from "@/components/ui/tooltip"

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning className="antialiased font-sans">
      <body>
        <ThemeProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
```

- [ ] **Step 2: Point font variables at fontsource families**

In `app/globals.css`, inside the existing `@theme inline { ... }` block, set (replace existing `--font-sans`/`--font-mono` lines if present):

```css
  --font-sans: "Geist Variable", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "Geist Mono Variable", ui-monospace, monospace;
```

- [ ] **Step 3: Check `TooltipProvider` export exists**

Run: `grep -n "TooltipProvider" components/ui/tooltip.tsx`
Expected: it appears in the export list. If the name differs, use the exported provider name.

- [ ] **Step 4: Build**

Run: `npm run build`
Expected: exit 0.

- [ ] **Step 5: Assert no Google font import remains**

Run: `grep -rn "next/font/google" app components || echo OK`
Expected: `OK`.

- [ ] **Step 6: Commit**

```bash
git add app/layout.tsx app/globals.css
git commit -m "fix: offline-safe fonts and global TooltipProvider

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 4: Source map config, shared types, upstream fetch

**Files:**
- Create: `scripts/sync/types.ts` (exact content from "Shared types" above, including `itemKey`), `scripts/sync/config.ts`, `scripts/sync/fetch-upstream.ts`

Item keys: everywhere an item is looked up or keyed (`--only`, `categories.json`, `guide-stamps.json`, `guide:stamp` CLI, site data, consistency), use `itemKey(item)` — `dialog`, `ai-elements/message`. Never look items up by bare `name` alone.
- Test: `scripts/sync/__tests__/config.test.ts`

**Interfaces:**
- Produces:
  - `UPSTREAM_REPO`, `SPARSE_PATHS: string[]`, `DOC_SECTIONS: DocSection[]`, `EXCLUDED_DOCS: string[]`, `CODE: {...}` (below).
  - `fetchUpstream(opts: { commit?: string }): { dir: string; commit: string }` — synchronous (uses `execFileSync`).

- [ ] **Step 1: Write failing test**

```ts
import { describe, expect, it } from "vitest"
import { DOC_SECTIONS, EXCLUDED_DOCS, SPARSE_PATHS, CODE } from "../config"

describe("source map", () => {
  it("covers all doc sections from spec §3.1", () => {
    const ups = DOC_SECTIONS.map((s) => s.upstream)
    for (const u of ["components/base", "ai-elements/base", "react", "utils", "helpers", "forms", "dark-mode", "rtl", "installation", "(root)", "registry", "changelog"]) {
      expect(ups).toContain(u)
    }
  })
  it("excludes spec §3.3 files", () => {
    expect(EXCLUDED_DOCS).toEqual(expect.arrayContaining(["(root)/figma.mdx", "(root)/_v0.mdx", "(root)/legacy.mdx", "(root)/javascript.mdx", "registry/open-in-v0.mdx"]))
  })
  it("sparse paths include every code source", () => {
    for (const p of Object.values(CODE)) expect(SPARSE_PATHS.some((s) => p.startsWith(s))).toBe(true)
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/config.test.ts`

- [ ] **Step 3: Implement `config.ts`**

```ts
export const UPSTREAM_REPO = "https://github.com/shadcn-ui/ui.git"
export const V4 = "apps/v4"

export interface DocSection {
  upstream: string            // dir under apps/v4/content/docs
  dest: string                // dir under reference/
  kind: "item" | "guide" | "changelog"
  itemKind?: "component" | "ai-element"
  demos: boolean
}

export const DOC_SECTIONS: DocSection[] = [
  { upstream: "components/base", dest: "components", kind: "item", itemKind: "component", demos: true },
  { upstream: "ai-elements/base", dest: "ai-elements", kind: "item", itemKind: "ai-element", demos: true },
  { upstream: "react", dest: "guides/react", kind: "guide", demos: true },
  { upstream: "utils", dest: "guides/utils", kind: "guide", demos: true },
  { upstream: "helpers", dest: "guides/helpers", kind: "guide", demos: true },
  { upstream: "forms", dest: "guides/forms", kind: "guide", demos: true },
  { upstream: "dark-mode", dest: "guides/dark-mode", kind: "guide", demos: false },
  { upstream: "rtl", dest: "guides/rtl", kind: "guide", demos: false },
  { upstream: "installation", dest: "guides/installation", kind: "guide", demos: false },
  { upstream: "(root)", dest: "guides/core", kind: "guide", demos: false },
  { upstream: "registry", dest: "guides/registry", kind: "guide", demos: false },
  { upstream: "changelog", dest: "changelog", kind: "changelog", demos: false },
]

export const EXCLUDED_DOCS = [
  "(root)/figma.mdx",
  "(root)/_v0.mdx",
  "(root)/legacy.mdx",
  "(root)/javascript.mdx",
  "registry/open-in-v0.mdx",
]

export const CODE = {
  docs: `${V4}/content/docs`,
  examples: `${V4}/examples/base`,
  showcase: `${V4}/registry/bases/base/examples`,
  blocks: `${V4}/registry/bases/base/blocks`,
  baseUi: `${V4}/registry/bases/base/ui`,
  baseComponents: `${V4}/registry/bases/base/components`,
  charts: `${V4}/registry/new-york-v4/charts`,
  formExamples: `${V4}/registry/new-york-v4/examples`,
  siteComponents: `${V4}/components`,
  siteLib: `${V4}/lib`,
  siteHooks: `${V4}/hooks`,
  skillShadcn: "skills/shadcn",
  skillMigrate: "skills/migrate-radix-to-base",
} as const

export const SPARSE_PATHS = [
  `${V4}/content/docs`,
  `${V4}/examples/base`,
  `${V4}/registry/bases/base`,
  `${V4}/registry/new-york-v4/charts`,
  `${V4}/registry/new-york-v4/examples`,
  `${V4}/components`,
  `${V4}/lib`,
  `${V4}/hooks`,
  "skills",
]

/** Output roots (posix, relative to repo root). */
export const OUT = {
  examples: "registry/examples",
  showcase: "registry/showcase",
  blocks: "registry/blocks",
  charts: "registry/charts",
  support: "registry/_support",
  reference: "reference",
  skillShadcn: ".claude/skills/shadcn",
  skillMigrate: "reference/official-skills/migrate-radix-to-base",
} as const
```

- [ ] **Step 4: Implement `fetch-upstream.ts`**

```ts
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { SPARSE_PATHS, UPSTREAM_REPO } from "./config"

function git(cwd: string, args: string[]): string {
  return execFileSync("git", args, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim()
}

export function fetchUpstream(opts: { commit?: string } = {}): { dir: string; commit: string } {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "shadcn-upstream-"))
  git(dir, ["init", "-q"])
  git(dir, ["remote", "add", "origin", UPSTREAM_REPO])
  git(dir, ["config", "core.sparseCheckout", "true"])
  git(dir, ["sparse-checkout", "set", "--no-cone", ...SPARSE_PATHS.map((p) => `/${p}/`), "/LICENSE.md"])
  const ref = opts.commit ?? "main"
  git(dir, ["fetch", "-q", "--depth", "1", "--filter=blob:none", "origin", ref])
  git(dir, ["checkout", "-q", "FETCH_HEAD"])
  const commit = git(dir, ["rev-parse", "HEAD"])
  for (const p of SPARSE_PATHS) {
    if (!fs.existsSync(path.join(dir, p))) {
      throw new Error(`Upstream path missing at ${commit}: ${p}. Update scripts/sync/config.ts.`)
    }
  }
  return { dir, commit }
}
```

- [ ] **Step 5: Run unit tests; smoke-test fetch manually**

Run: `npx vitest run scripts/sync/__tests__/config.test.ts`
Expected: PASS.

Run: `npx tsx -e "import('./scripts/sync/fetch-upstream.ts').then(m=>console.log(m.fetchUpstream({})))"`
Expected: prints `{ dir: '<tmp>/shadcn-upstream-…', commit: '<40-hex>' }`.

- [ ] **Step 6: Commit**

```bash
git add scripts/sync/types.ts scripts/sync/config.ts scripts/sync/fetch-upstream.ts scripts/sync/__tests__/config.test.ts
git commit -m "feat(sync): source map, shared types, upstream sparse fetch

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 5: Import rewrite rules

**Files:**
- Create: `scripts/sync/rewrite-imports.ts`
- Test: `scripts/sync/__tests__/rewrite-imports.test.ts`

**Interfaces:**
- Produces: `rewriteImports(code: string, ctx: { kind: "example" | "showcase" | "block" | "chart" | "support" }): RewriteResult` where

```ts
export interface RewriteResult {
  code: string
  supportImports: string[]   // upstream site-internal specifiers needing a copy, e.g. "@/components/markdown"
  notes: string[]            // human-readable rewrite notes for the report
  unresolved: string[]       // `@/` specifiers with no rule (site-only: @/app/*, @/registry/icons/*, @/registry/styles, …)
}
```

Rules (spec §5.2), applied to string literals in `import`/`export … from`/`import()`:

| From | To |
|---|---|
| `@/styles/<style>/ui/<x>` and `@/styles/<style>/ui-rtl/<x>` | `@/components/ui/<x>` (note if style ≠ base-nova: `style <style> → base-nova`) |
| `@/registry/bases/base/ui/<x>` | `@/components/ui/<x>` |
| `@/registry/bases/base/lib/utils` | `@/lib/utils` |
| `@/registry/bases/base/lib/<x>` | `@/lib/<x>` |
| `@/registry/bases/base/hooks/<x>` | `@/hooks/<x>` |
| `@/registry/bases/base/components/<x>` | `@/registry/_support/components/<x>` (support import) |
| `@/registry/new-york-v4/ui/<x>` | `@/components/ui/<x>` (note `adapted from new-york-v4`) |
| `@/registry/new-york-v4/hooks/<x>` | `@/hooks/<x>` |
| `@/registry/new-york-v4/lib/utils` | `@/lib/utils` |
| `@/examples/base/<x>` | `@/registry/examples/<x>` |
| `@/registry/bases/base/blocks/<x>` | `@/registry/blocks/<x>` (blocks import their own sub-components) |
| `@/registry/new-york-v4/examples/<x>` | `@/registry/examples/<x>` (form demos, Task 7) |
| `@/hooks/use-mobile`, `@/lib/utils`, `@/components/ui/<x>` | unchanged (already project paths) |
| other `@/components/<x>` | `@/registry/_support/components/<x>` (support import) |
| other `@/lib/<x>` | `@/registry/_support/lib/<x>` (support import) |
| other `@/hooks/<x>` | `@/registry/_support/hooks/<x>` (support import) |
| `@/app/(create)/components/icon-placeholder` | removed by Task 6 before this runs; if still present → `unresolved` |
| any other `@/…` (e.g. `@/app/*`, `@/registry/icons/*`, `@/registry/styles`) | unchanged and added to `unresolved` |

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from "vitest"
import { rewriteImports } from "../rewrite-imports"

const r = (code: string, kind: any = "example") => rewriteImports(code, { kind })

describe("rewriteImports", () => {
  it("maps base-nova ui", () => {
    expect(r(`import { Button } from "@/styles/base-nova/ui/button"`).code).toBe(`import { Button } from "@/components/ui/button"`)
  })
  it("maps base-rhea ui with a note", () => {
    const out = r(`import { Bubble } from "@/styles/base-rhea/ui/bubble"`)
    expect(out.code).toContain(`"@/components/ui/bubble"`)
    expect(out.notes).toContain("style base-rhea → base-nova")
  })
  it("maps ui-rtl to ui", () => {
    expect(r(`import { Alert } from "@/styles/base-nova/ui-rtl/alert"`).code).toContain(`"@/components/ui/alert"`)
  })
  it("maps registry base ui/lib/hooks", () => {
    const out = r([
      `import { Button } from "@/registry/bases/base/ui/button"`,
      `import { cn } from "@/registry/bases/base/lib/utils"`,
      `import { useIsMobile } from "@/registry/bases/base/hooks/use-mobile"`,
    ].join("\n"), "showcase")
    expect(out.code).toContain(`"@/components/ui/button"`)
    expect(out.code).toContain(`"@/lib/utils"`)
    expect(out.code).toContain(`"@/hooks/use-mobile"`)
  })
  it("routes base components to support", () => {
    const out = r(`import { Example } from "@/registry/bases/base/components/example"`, "showcase")
    expect(out.code).toContain(`"@/registry/_support/components/example"`)
    expect(out.supportImports).toEqual(["@/registry/bases/base/components/example"])
  })
  it("maps new-york-v4 chart imports with note", () => {
    const out = r(`import { Card } from "@/registry/new-york-v4/ui/card"`, "chart")
    expect(out.code).toContain(`"@/components/ui/card"`)
    expect(out.notes).toContain("adapted from new-york-v4")
  })
  it("maps sibling example imports", () => {
    expect(r(`import { X } from "@/examples/base/button-demo"`).code).toContain(`"@/registry/examples/button-demo"`)
  })
  it("routes site-internal components and lib to support", () => {
    const out = r(`import { Markdown } from "@/components/markdown"\nimport { createChat } from "@/lib/ai"`)
    expect(out.code).toContain(`"@/registry/_support/components/markdown"`)
    expect(out.code).toContain(`"@/registry/_support/lib/ai"`)
    expect(out.supportImports.sort()).toEqual(["@/components/markdown", "@/lib/ai"])
  })
  it("keeps lib/utils and hooks/use-mobile", () => {
    const code = `import { cn } from "@/lib/utils"\nimport { useIsMobile } from "@/hooks/use-mobile"`
    expect(r(code).code).toBe(code)
  })
  it("maps block-internal imports", () => {
    expect(r(`import { LoginForm } from "@/registry/bases/base/blocks/login-03/components/login-form"`, "block").code).toContain(`"@/registry/blocks/login-03/components/login-form"`)
  })
  it("keeps @/components/ui paths", () => {
    const out = r(`import { Button } from "@/components/ui/button"`)
    expect(out.code).toContain(`"@/components/ui/button"`)
    expect(out.supportImports).toEqual([])
  })
  it("reports site-only specifiers as unresolved", () => {
    const out = r(`import { fonts } from "@/app/(create)/lib/fonts"\nimport { X } from "@/registry/icons/__lucide__"\nimport { s } from "@/registry/styles"`, "block")
    expect(out.unresolved).toEqual(["@/app/(create)/lib/fonts", "@/registry/icons/__lucide__", "@/registry/styles"])
  })
  it("handles dynamic import and export-from", () => {
    const out = r(`const m = import("@/styles/base-nova/ui/card")\nexport { Card } from "@/styles/base-nova/ui/card"`)
    expect(out.code.match(/@\/components\/ui\/card/g)?.length).toBe(2)
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/rewrite-imports.test.ts`

- [ ] **Step 3: Implement**

```ts
export interface RewriteResult {
  code: string
  supportImports: string[]
  notes: string[]
  unresolved: string[]
}

const KEEP = new Set(["@/lib/utils", "@/hooks/use-mobile"])
const KEEP_PREFIX = ["@/components/ui/"]
const SPECIFIER = /(\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)(["'])(@\/[^"']+)\2/g

export function rewriteImports(
  code: string,
  _ctx: { kind: "example" | "showcase" | "block" | "chart" | "support" }
): RewriteResult {
  const supportImports = new Set<string>()
  const notes = new Set<string>()
  const unresolved = new Set<string>()

  const map = (spec: string): string => {
    if (KEEP.has(spec) || KEEP_PREFIX.some((k) => spec.startsWith(k))) return spec
    let m: RegExpMatchArray | null
    if ((m = spec.match(/^@\/styles\/([\w-]+)\/(ui|ui-rtl)\/(.+)$/))) {
      if (m[1] !== "base-nova") notes.add(`style ${m[1]} → base-nova`)
      return `@/components/ui/${m[3]}`
    }
    if ((m = spec.match(/^@\/registry\/bases\/base\/ui\/(.+)$/))) return `@/components/ui/${m[1]}`
    if (spec === "@/registry/bases/base/lib/utils") return "@/lib/utils"
    if ((m = spec.match(/^@\/registry\/bases\/base\/lib\/(.+)$/))) return `@/lib/${m[1]}`
    if ((m = spec.match(/^@\/registry\/bases\/base\/hooks\/(.+)$/))) return `@/hooks/${m[1]}`
    if ((m = spec.match(/^@\/registry\/bases\/base\/components\/(.+)$/))) {
      supportImports.add(spec)
      return `@/registry/_support/components/${m[1]}`
    }
    if ((m = spec.match(/^@\/registry\/new-york-v4\/ui\/(.+)$/))) {
      notes.add("adapted from new-york-v4")
      return `@/components/ui/${m[1]}`
    }
    if ((m = spec.match(/^@\/registry\/new-york-v4\/hooks\/(.+)$/))) return `@/hooks/${m[1]}`
    if (spec === "@/registry/new-york-v4/lib/utils") return "@/lib/utils"
    if ((m = spec.match(/^@\/examples\/base\/(.+)$/))) return `@/registry/examples/${m[1]}`
    if ((m = spec.match(/^@\/registry\/bases\/base\/blocks\/(.+)$/))) return `@/registry/blocks/${m[1]}`
    if ((m = spec.match(/^@\/registry\/new-york-v4\/examples\/(.+)$/))) return `@/registry/examples/${m[1]}`
    if ((m = spec.match(/^@\/(components|lib|hooks)\/(.+)$/))) {
      supportImports.add(spec)
      return `@/registry/_support/${m[1]}/${m[2]}`
    }
    unresolved.add(spec)
    return spec
  }

  const out = code.replace(SPECIFIER, (_all, lead: string, q: string, spec: string) => `${lead}${q}${map(spec)}${q}`)
  return { code: out, supportImports: [...supportImports].sort(), notes: [...notes].sort(), unresolved: [...unresolved].sort() }
}
```

- [ ] **Step 4: Run tests**

Run: `npx vitest run scripts/sync/__tests__/rewrite-imports.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/sync/rewrite-imports.ts scripts/sync/__tests__/rewrite-imports.test.ts
git commit -m "feat(sync): import rewrite rules (spec §5.2)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 6: IconPlaceholder → lucide rewrite

**Files:**
- Create: `scripts/sync/icon-placeholder.ts`
- Test: `scripts/sync/__tests__/icon-placeholder.test.ts`

**Interfaces:**
- Produces: `rewriteIconPlaceholders(code: string): { code: string; icons: string[]; unresolved: number }`.
  - Every `<IconPlaceholder … lucide="Name" … />` becomes `<Name … />` keeping all attributes except `lucide|tabler|hugeicons|phosphor|remixicon`.
  - Removes the `IconPlaceholder` import line; adds/merges `import { … } from "lucide-react"` (sorted, deduped).
  - An `IconPlaceholder` without `lucide=` increments `unresolved` and is left as-is (the Radix gate then fails, forcing an override).

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from "vitest"
import { rewriteIconPlaceholders } from "../icon-placeholder"

const SRC = `import { Button } from "@/components/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

export function A() {
  return (
    <Button>
      <IconPlaceholder
        lucide="ArrowRightIcon"
        tabler="IconArrowRight"
        hugeicons="ArrowRight02Icon"
        phosphor="ArrowRightIcon"
        remixicon="RiArrowRightLine"
        data-icon="inline-end"
      />
      <IconPlaceholder lucide="PlusIcon" tabler="IconPlus" className="size-4" />
    </Button>
  )
}
`

describe("rewriteIconPlaceholders", () => {
  it("replaces placeholders with lucide components and keeps other props", () => {
    const out = rewriteIconPlaceholders(SRC)
    expect(out.code).toContain(`<ArrowRightIcon data-icon="inline-end" />`)
    expect(out.code).toContain(`<PlusIcon className="size-4" />`)
    expect(out.code).not.toContain("IconPlaceholder")
    expect(out.code).toContain(`import { ArrowRightIcon, PlusIcon } from "lucide-react"`)
    expect(out.icons).toEqual(["ArrowRightIcon", "PlusIcon"])
    expect(out.unresolved).toBe(0)
  })
  it("merges into an existing lucide import", () => {
    const out = rewriteIconPlaceholders(`import { XIcon } from "lucide-react"\n` + SRC)
    expect(out.code).toContain(`import { ArrowRightIcon, PlusIcon, XIcon } from "lucide-react"`)
    expect(out.code.match(/from "lucide-react"/g)?.length).toBe(1)
  })
  it("counts placeholders without lucide name", () => {
    const out = rewriteIconPlaceholders(`import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"\nconst a = <IconPlaceholder tabler="IconX" />`)
    expect(out.unresolved).toBe(1)
  })
  it("is a no-op without placeholders", () => {
    const code = `export const a = 1\n`
    expect(rewriteIconPlaceholders(code)).toEqual({ code, icons: [], unresolved: 0 })
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/icon-placeholder.test.ts`

- [ ] **Step 3: Implement**

```ts
const TAG = /<IconPlaceholder\b([\s\S]*?)\/>/g
const LIB_ATTR = /\s+(lucide|tabler|hugeicons|phosphor|remixicon)="[^"]*"/g
const IMPORT_LINE = /^import\s*\{\s*IconPlaceholder\s*\}\s*from\s*["'][^"']*icon-placeholder["'];?\s*\n/m
const LUCIDE_IMPORT = /^import\s*\{([^}]*)\}\s*from\s*["']lucide-react["'];?\s*$/m

export function rewriteIconPlaceholders(code: string): { code: string; icons: string[]; unresolved: number } {
  if (!code.includes("IconPlaceholder")) return { code, icons: [], unresolved: 0 }
  const icons = new Set<string>()
  let unresolved = 0

  let out = code.replace(TAG, (whole, attrs: string) => {
    const name = attrs.match(/\slucide="([^"]+)"/)?.[1]
    if (!name) {
      unresolved++
      return whole
    }
    icons.add(name)
    const rest = attrs.replace(LIB_ATTR, "").replace(/\s+/g, " ").trim()
    return rest ? `<${name} ${rest} />` : `<${name} />`
  })

  if (unresolved === 0) out = out.replace(IMPORT_LINE, "")

  if (icons.size) {
    const existing = out.match(LUCIDE_IMPORT)
    const names = new Set(icons)
    if (existing) {
      for (const n of existing[1].split(",").map((s) => s.trim()).filter(Boolean)) names.add(n)
      out = out.replace(LUCIDE_IMPORT, `import { ${[...names].sort().join(", ")} } from "lucide-react"`)
    } else {
      const line = `import { ${[...names].sort().join(", ")} } from "lucide-react"\n`
      const firstImport = out.search(/^import\s/m)
      out = firstImport >= 0 ? out.slice(0, firstImport) + line + out.slice(firstImport) : line + out
    }
  }
  return { code: out, icons: [...icons].sort(), unresolved }
}
```

- [ ] **Step 4: Run tests**

Run: `npx vitest run scripts/sync/__tests__/icon-placeholder.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/sync/icon-placeholder.ts scripts/sync/__tests__/icon-placeholder.test.ts
git commit -m "feat(sync): rewrite IconPlaceholder to lucide imports

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 7: Code importer with support scan and overrides

**Files:**
- Create: `scripts/sync/import-code.ts`, `scripts/sync/overrides.ts`, `scripts/sync/overrides/README.md`
- Test: `scripts/sync/__tests__/import-code.test.ts`, fixtures under `scripts/sync/__tests__/fixtures/upstream/`

**Interfaces:**
- Consumes: `rewriteImports`, `rewriteIconPlaceholders`, `CODE`, `OUT`, `writeText`, `listFiles`, `rel`.
- Produces:
  - `importCode(upstreamDir: string, outRoot: string, opts?: { only?: string[] }): ImportResult`

```ts
export interface ImportResult {
  files: string[]                                   // posix paths written, relative to outRoot
  rewrites: { file: string; note: string }[]
  unresolvedImports: { file: string; specifier: string }[]
  unresolvedIcons: { file: string; count: number }[]
  quarantined: { file: string; reason: string }[]   // not written; see behavior 8
  rewrittenHashes: Record<string, string>           // sha256 of rewritten content for EVERY processed file, incl. quarantined
  demoNames: string[]                               // written examples basenames without .tsx
  showcaseNames: string[]                           // e.g. "button-example"
  blockNames: string[]                              // written blocks only
  chartNames: string[]
}
```

  - `applyOverrides(outRoot: string, upstreamHashes: Record<string, string>): { file: string; status: "applied" | "stale" }[]`
    Override files live at `scripts/sync/overrides/<generated posix path>` and start with a header line `// override-of: <sha256 of the rewritten upstream file>`. If the current rewritten upstream hash differs, status is `stale` (override still applied; report flags it).

Behavior:
1. Examples: every top-level `*.tsx` in `CODE.examples` → `registry/examples/<name>.tsx`.
2. Showcase: `CODE.showcase/*-example.tsx` → `registry/showcase/`.
3. Blocks: each dir in `CODE.blocks` (skip `_registry.ts`) copied recursively → `registry/blocks/<block>/…` (non-tsx files like `data.json` copied verbatim). Block metadata parsed from `CODE.blocks/_registry.ts` (`name`, `registryDependencies`) for the manifest.
4. Charts: `CODE.charts/chart-*.tsx` → `registry/charts/`, prefixed with the comment `// Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.`
5. Form demos: `CODE.formExamples/form-*.tsx` → `registry/examples/`, prefixed with `// Adapted from new-york-v4 (Radix) example; not an upstream Base UI file.` (forms docs reference these names; spec §3.1 forms "yes").
6. Every file: `rewriteIconPlaceholders` then `rewriteImports`.
7. Support scan: resolve each support import to an upstream file (`<spec>.tsx`, `.ts`, `/index.tsx`, `/index.ts` under `CODE.siteComponents`/`siteLib`/`siteHooks`/`CODE.baseComponents`); process with the same rewrites; repeat until no new support imports.
8. Quarantine: a file is quarantined (not written, listed in `quarantined`) if it has an `unresolved` specifier, an unresolvable support import, an unresolved IconPlaceholder, or imports a quarantined support file (transitively). If any file of a block is quarantined, the whole block is quarantined. All files are held in memory until quarantine is computed, then written. (Upstream `preview*` blocks depend on site-only `@/app/*`, `@/registry/icons/*`, `@/registry/styles` and are expected to be quarantined.)
9. `only` filter (P1 subset): when set, examples are limited to names equal to or starting with `<entry>-`; showcase to `<entry>-example`; blocks and charts to names listed in `only`; form demos only if `only` contains `forms`. Support files follow imports.

- [ ] **Step 1: Create fixtures and write failing tests**

Fixtures (create these files):

`scripts/sync/__tests__/fixtures/upstream/apps/v4/examples/base/button-outline.tsx`:

```tsx
import { Button } from "@/styles/base-nova/ui/button"

export default function ButtonOutline() {
  return <Button variant="outline">Outline</Button>
}
```

`…/apps/v4/examples/base/chat-mini.tsx`:

```tsx
import { Markdown } from "@/components/markdown"
import { Missing } from "@/components/does-not-exist"

export function ChatMini() {
  return <Markdown>{Missing ? "a" : "b"}</Markdown>
}
```

`…/apps/v4/components/markdown.tsx`:

```tsx
import { cn } from "@/lib/utils"
import { helper } from "@/lib/markdown-helper"

export function Markdown({ children }: { children: React.ReactNode }) {
  return <div className={cn(helper())}>{children}</div>
}
```

`…/apps/v4/lib/markdown-helper.ts`:

```ts
export function helper() {
  return "prose"
}
```

`…/apps/v4/registry/bases/base/examples/button-example.tsx`:

```tsx
import { Example } from "@/registry/bases/base/components/example"
import { Button } from "@/registry/bases/base/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

export default function ButtonExample() {
  return (
    <Example title="x">
      <Button><IconPlaceholder lucide="PlusIcon" tabler="IconPlus" /></Button>
    </Example>
  )
}
```

`…/apps/v4/registry/bases/base/components/example.tsx`:

```tsx
export function Example({ title, children }: { title: string; children: React.ReactNode }) {
  return <section title={title}>{children}</section>
}
```

`…/apps/v4/registry/bases/base/blocks/_registry.ts`:

```ts
export const blocks = [
  { name: "login-01", type: "registry:block", registryDependencies: ["button", "card"], files: [{ path: "blocks/login-01/page.tsx" }] },
]
```

`…/apps/v4/registry/bases/base/blocks/login-01/page.tsx`:

```tsx
import { Button } from "@/registry/bases/base/ui/button"
export default function Page() {
  return <Button>Login</Button>
}
```

`…/apps/v4/registry/new-york-v4/charts/chart-bar-default.tsx`:

```tsx
import { Card } from "@/registry/new-york-v4/ui/card"
export function ChartBarDefault() {
  return <Card />
}
```

`…/apps/v4/registry/new-york-v4/examples/form-rhf-demo.tsx`:

```tsx
import { Button } from "@/registry/new-york-v4/ui/button"
export default function FormRhfDemo() {
  return <Button type="submit">Submit</Button>
}
```

`…/apps/v4/registry/bases/base/blocks/preview/index.tsx`:

```tsx
import { fonts } from "@/app/(create)/lib/fonts"
export default function Preview() {
  return <div>{String(fonts)}</div>
}
```

Add `{ name: "preview", type: "registry:block", registryDependencies: ["button"], files: [{ path: "blocks/preview/index.tsx" }] },` to the fixture `blocks/_registry.ts` array.

`…/apps/v4/registry/new-york-v4/examples/form-next-demo.tsx` and its sibling `form-next-demo-schema.ts`:

```tsx
import { schema } from "./form-next-demo-schema"
export default function FormNextDemo() {
  return <pre>{String(schema)}</pre>
}
```

```ts
export const schema = "s"
```

Extra test (add to `import-code.test.ts`):

```ts
  it("copies relative .ts siblings of form demos and keeps them out of demoNames", () => {
    const { out, res } = run()
    expect(fs.existsSync(path.join(out, "registry/examples/form-next-demo-schema.ts"))).toBe(true)
    expect(res.demoNames).not.toContain("form-next-demo-schema")
  })
```

Test `scripts/sync/__tests__/import-code.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { importCode } from "../import-code"

const FIX = path.join(import.meta.dirname, "fixtures", "upstream")

function run() {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), "imp-"))
  return { out, res: importCode(FIX, out) }
}
const read = (out: string, p: string) => fs.readFileSync(path.join(out, p), "utf8")

describe("importCode", () => {
  it("imports examples with rewritten imports", () => {
    const { out, res } = run()
    expect(read(out, "registry/examples/button-outline.tsx")).toContain(`"@/components/ui/button"`)
    expect(res.demoNames).toEqual(["button-outline", "form-next-demo", "form-rhf-demo"])
  })
  it("imports form demos as adapted examples", () => {
    const { out } = run()
    expect(read(out, "registry/examples/form-rhf-demo.tsx").startsWith("// Adapted from new-york-v4 (Radix) example; not an upstream Base UI file.")).toBe(true)
  })
  it("quarantines blocks with site-only imports", () => {
    const { out, res } = run()
    expect(fs.existsSync(path.join(out, "registry/blocks/preview"))).toBe(false)
    expect(res.blockNames).toEqual(["login-01"])
    expect(res.quarantined.map((q) => q.file)).toContain("registry/blocks/preview/index.tsx")
  })
  it("applies the only filter", () => {
    const outDir = fs.mkdtempSync(path.join(os.tmpdir(), "imp-"))
    const res = importCode(FIX, outDir, { only: ["button"] })
    expect(res.demoNames).toEqual(["button-outline"])
    expect(res.showcaseNames).toEqual(["button-example"])
    expect(res.blockNames).toEqual([])
    expect(res.chartNames).toEqual([])
  })
  it("rewrites showcase icons and copies the Example support file", () => {
    const { out } = run()
    const s = read(out, "registry/showcase/button-example.tsx")
    expect(s).toContain("<PlusIcon />")
    expect(s).toContain(`"@/registry/_support/components/example"`)
    expect(fs.existsSync(path.join(out, "registry/_support/components/example.tsx"))).toBe(true)
  })
  it("copies support files transitively", () => {
    const { out } = run()
    expect(read(out, "registry/_support/components/markdown.tsx")).toContain(`"@/registry/_support/lib/markdown-helper"`)
    expect(fs.existsSync(path.join(out, "registry/_support/lib/markdown-helper.ts"))).toBe(true)
  })
  it("reports and quarantines unresolved site-internal import", () => {
    const { out, res } = run()
    expect(res.unresolvedImports).toContainEqual({ file: "registry/examples/chat-mini.tsx", specifier: "@/components/does-not-exist" })
    expect(fs.existsSync(path.join(out, "registry/examples/chat-mini.tsx"))).toBe(false)
    expect(res.quarantined).toContainEqual({ file: "registry/examples/chat-mini.tsx", reason: "unresolved import @/components/does-not-exist" })
  })
  it("imports blocks and charts with adapted header", () => {
    const { out, res } = run()
    expect(res.blockNames).toEqual(["login-01"])
    expect(read(out, "registry/charts/chart-bar-default.tsx").startsWith("// Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.")).toBe(true)
    expect(res.rewrites).toContainEqual({ file: "registry/charts/chart-bar-default.tsx", note: "adapted from new-york-v4" })
  })
  it("emits posix paths", () => {
    const { res } = run()
    expect(res.files.every((f) => !f.includes("\\"))).toBe(true)
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/import-code.test.ts`

- [ ] **Step 3: Implement `import-code.ts`**

```ts
import fs from "node:fs"
import path from "node:path"
import { CODE, OUT } from "./config"
import { rewriteImports } from "./rewrite-imports"
import { rewriteIconPlaceholders } from "./icon-placeholder"
import { listFiles, readText, toPosix, writeText } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"

export interface ImportResult {
  files: string[]
  rewrites: { file: string; note: string }[]
  unresolvedImports: { file: string; specifier: string }[]
  unresolvedIcons: { file: string; count: number }[]
  quarantined: { file: string; reason: string }[]
  rewrittenHashes: Record<string, string>
  demoNames: string[]
  showcaseNames: string[]
  blockNames: string[]
  chartNames: string[]
}

const ADAPTED_CHART = "// Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.\n"
const ADAPTED_EXAMPLE = "// Adapted from new-york-v4 (Radix) example; not an upstream Base UI file.\n"
type Kind = "example" | "showcase" | "block" | "chart" | "support"

interface Pending { code: string; binary: boolean; srcAbs: string; supportDeps: string[]; problems: string[]; block?: string }

export function importCode(upstreamDir: string, outRoot: string, opts: { only?: string[] } = {}): ImportResult {
  const res: ImportResult = { files: [], rewrites: [], unresolvedImports: [], unresolvedIcons: [], quarantined: [], rewrittenHashes: {}, demoNames: [], showcaseNames: [], blockNames: [], chartNames: [] }
  const pending = new Map<string, Pending>() // outRel → content
  const queue: { spec: string; from: string }[] = []
  const only = opts.only?.map((o) => o.replace(/^ai-elements\//, ""))
  // Subset filter only; over-inclusion (e.g. "input" also pulls input-group demos) is harmless here.
  const matchesItem = (name: string) => !only || only.some((o) => name === o || name.startsWith(`${o}-`))

  const add = (srcAbs: string, outRel: string, kind: Kind, header = "", block?: string) => {
    const entry: Pending = { code: "", binary: false, srcAbs, supportDeps: [], problems: [], block }
    if (/\.(tsx|ts)$/.test(srcAbs)) {
      let code = readText(srcAbs)
      const icons = rewriteIconPlaceholders(code)
      code = icons.code
      if (icons.unresolved) {
        res.unresolvedIcons.push({ file: outRel, count: icons.unresolved })
        entry.problems.push(`unresolved IconPlaceholder x${icons.unresolved}`)
      }
      const rw = rewriteImports(code, { kind })
      for (const note of rw.notes) res.rewrites.push({ file: outRel, note })
      for (const u of rw.unresolved) {
        res.unresolvedImports.push({ file: outRel, specifier: u })
        entry.problems.push(`unresolved import ${u}`)
      }
      for (const spec of rw.supportImports) queue.push({ spec, from: outRel })
      entry.code = header + rw.code
    } else {
      entry.binary = true
    }
    pending.set(outRel, entry)
  }

  const up = (p: string) => path.join(upstreamDir, p)
  const tsx = (dir: string, re: RegExp) => (fs.existsSync(up(dir)) ? fs.readdirSync(up(dir)).filter((f) => re.test(f)).sort(cmp) : [])

  for (const f of tsx(CODE.examples, /\.tsx$/)) if (matchesItem(f.replace(/\.tsx$/, ""))) add(path.join(up(CODE.examples), f), `${OUT.examples}/${f}`, "example")
  if (!only || only.includes("forms")) for (const f of tsx(CODE.formExamples, /^form-.*\.tsx?$/)) add(path.join(up(CODE.formExamples), f), `${OUT.examples}/${f}`, "example", ADAPTED_EXAMPLE)
  for (const f of tsx(CODE.showcase, /-example\.tsx$/)) if (!only || only.includes(f.replace(/-example\.tsx$/, ""))) add(path.join(up(CODE.showcase), f), `${OUT.showcase}/${f}`, "showcase")
  const blockDirs = fs.readdirSync(up(CODE.blocks), { withFileTypes: true }).filter((e) => e.isDirectory()).map((e) => e.name).sort(cmp)
  for (const name of blockDirs) {
    if (only && !only.includes(name)) continue
    const dir = path.join(up(CODE.blocks), name)
    for (const file of listFiles(dir)) add(file, `${OUT.blocks}/${name}/${toPosix(path.relative(dir, file))}`, "block", "", name)
  }
  for (const f of tsx(CODE.charts, /^chart-.*\.tsx$/)) if (!only || only.includes(f.replace(/\.tsx$/, ""))) add(path.join(up(CODE.charts), f), `${OUT.charts}/${f}`, "chart", ADAPTED_CHART)

  // Support scan (transitive).
  const supportOf = new Map<string, string | null>() // spec → outRel | null
  while (queue.length) {
    const { spec, from } = queue.shift()!
    if (!supportOf.has(spec)) {
      const resolved = resolveSupport(upstreamDir, spec)
      supportOf.set(spec, resolved?.outRel ?? null)
      if (resolved && !pending.has(resolved.outRel)) add(resolved.abs, resolved.outRel, "support")
    }
    const target = supportOf.get(spec)!
    const fromEntry = pending.get(from)!
    if (target) fromEntry.supportDeps.push(target)
    else {
      res.unresolvedImports.push({ file: from, specifier: spec })
      fromEntry.problems.push(`unresolved import ${spec}`)
    }
  }

  // Relative imports must resolve to another pending file (e.g. form-next-demo.tsx → ./form-next-demo-action.ts).
  for (const [f, e] of pending) {
    if (e.binary) continue
    for (const m of e.code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["'](\.{1,2}\/[^"']+)["']/g)) {
      const base = path.posix.normalize(path.posix.join(path.posix.dirname(f), m[1]))
      const hit = ["", ".tsx", ".ts", ".json", "/index.tsx", "/index.ts"].map((x) => base + x).find((c) => pending.has(c))
      if (hit) e.supportDeps.push(hit)
      else e.problems.push(`unresolved relative import ${m[1]}`)
    }
  }

  // Quarantine propagation.
  const bad = new Map<string, string>()
  for (const [f, e] of pending) if (e.problems.length) bad.set(f, e.problems[0])
  let changed = true
  while (changed) {
    changed = false
    for (const [f, e] of pending) {
      if (bad.has(f)) continue
      const dep = e.supportDeps.find((d) => bad.has(d))
      if (dep) {
        bad.set(f, `imports quarantined ${dep}`)
        changed = true
      }
    }
  }
  const badBlocks = new Set([...bad.keys()].map((f) => pending.get(f)!.block).filter((b): b is string => !!b))
  for (const [f, e] of pending) if (e.block && badBlocks.has(e.block) && !bad.has(f)) bad.set(f, `block ${e.block} quarantined`)

  for (const [f, e] of [...pending].sort(([a], [b]) => cmp(a, b))) {
    if (!e.binary) res.rewrittenHashes[f] = sha256(e.code)
    if (bad.has(f)) {
      res.quarantined.push({ file: f, reason: bad.get(f)! })
      continue
    }
    const dest = path.join(outRoot, f)
    if (e.binary) {
      fs.mkdirSync(path.dirname(dest), { recursive: true })
      fs.copyFileSync(e.srcAbs, dest)
    } else writeText(dest, e.code)
    res.files.push(f)
    if (f.startsWith(`${OUT.examples}/`) && f.endsWith(".tsx")) res.demoNames.push(path.posix.basename(f, ".tsx"))
    if (f.startsWith(`${OUT.showcase}/`)) res.showcaseNames.push(path.posix.basename(f, ".tsx"))
    if (f.startsWith(`${OUT.charts}/`)) res.chartNames.push(path.posix.basename(f, ".tsx"))
  }
  res.blockNames = blockDirs.filter((b) => (!only || only.includes(b)) && !badBlocks.has(b))
  res.unresolvedImports.sort((a, b) => cmp(a.file + a.specifier, b.file + b.specifier))
  return res
}

function resolveSupport(upstreamDir: string, spec: string): { abs: string; outRel: string } | null {
  const roots: [RegExp, string, string][] = [
    [/^@\/registry\/bases\/base\/components\/(.+)$/, CODE.baseComponents, "components"],
    [/^@\/components\/(.+)$/, CODE.siteComponents, "components"],
    [/^@\/lib\/(.+)$/, CODE.siteLib, "lib"],
    [/^@\/hooks\/(.+)$/, CODE.siteHooks, "hooks"],
  ]
  for (const [re, root, outDir] of roots) {
    const m = spec.match(re)
    if (!m) continue
    for (const suffix of [".tsx", ".ts", "/index.tsx", "/index.ts"]) {
      const abs = path.join(upstreamDir, root, m[1] + suffix)
      if (fs.existsSync(abs)) return { abs, outRel: `${OUT.support}/${outDir}/${m[1]}${suffix}` }
    }
  }
  return null
}

export function parseBlockRegistry(upstreamDir: string): { name: string; registryDependencies: string[] }[] {
  const text = readText(path.join(upstreamDir, CODE.blocks, "_registry.ts"))
  const out: { name: string; registryDependencies: string[] }[] = []
  const re = /name:\s*"([^"]+)"[\s\S]*?registryDependencies:\s*\[([^\]]*)\]/g
  let m: RegExpExecArray | null
  while ((m = re.exec(text))) {
    out.push({ name: m[1], registryDependencies: [...m[2].matchAll(/"([^"]+)"/g)].map((x) => x[1]) })
  }
  return out
}
```

- [ ] **Step 4: Implement `overrides.ts` and its README**

```ts
import fs from "node:fs"
import path from "node:path"
import { listFiles, readText, toPosix, writeText, fromRoot } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"

const OVERRIDES = () => fromRoot("scripts", "sync", "overrides")
const HEADER = /^\/\/ override-of: ([0-9a-f]{64})\n/

/** upstreamHashes: generated posix path → sha256 of the rewritten upstream content before overriding. */
export function applyOverrides(outRoot: string, upstreamHashes: Record<string, string>): { file: string; status: "applied" | "stale" }[] {
  const results: { file: string; status: "applied" | "stale" }[] = []
  for (const abs of listFiles(OVERRIDES(), (f) => /\.(tsx|ts)$/.test(f))) {
    const target = toPosix(path.relative(OVERRIDES(), abs))
    const text = readText(abs)
    const m = text.match(HEADER)
    const status = m && upstreamHashes[target] === m[1] ? "applied" : "stale"
    writeText(path.join(outRoot, target), text.replace(HEADER, ""))
    results.push({ file: target, status })
  }
  return results.sort((a, b) => cmp(a.file, b.file))
}

export function overrideHeaderFor(rewrittenUpstream: string): string {
  return `// override-of: ${sha256(rewrittenUpstream)}\n`
}

export function hasOverride(target: string): boolean {
  return fs.existsSync(path.join(OVERRIDES(), target))
}
```

`scripts/sync/overrides/README.md`:

```markdown
# Overrides

Authored replacements for generated files that need manual adaptation (e.g. charts using the Radix `Select` API).

- Path mirrors the generated path: `overrides/registry/charts/chart-area-interactive.tsx` replaces `registry/charts/chart-area-interactive.tsx`.
- First line must be `// override-of: <sha256>` where `<sha256>` is the hash of the rewritten upstream file it replaces. Print it with `npm run sync -- --upstream-dir <clone> --print-hash <generated path>` (computed in memory from upstream, so an existing override does not affect it).
- An override can also replace a quarantined file (e.g. a demo whose site-only import you rewrote by hand); it is then imported normally.
- When upstream changes that file, sync still applies the override but reports it as `stale` in `reference/SYNC-REPORT.md`; re-check the override against the new upstream and update the hash.
```

- [ ] **Step 5: Run tests**

Run: `npx vitest run scripts/sync/__tests__/import-code.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add scripts/sync/import-code.ts scripts/sync/overrides.ts scripts/sync/overrides/README.md scripts/sync/__tests__
git commit -m "feat(sync): code importer with transitive support scan and overrides

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 8: MDX → Markdown converter

**Files:**
- Create: `scripts/sync/mdx-to-md.ts`
- Test: `scripts/sync/__tests__/mdx-to-md.test.ts`

**Interfaces:**
- Consumes: `DemoRef`.
- Produces:

```ts
export interface ConvertContext {
  file: string                                    // upstream posix path, for reports
  demoPath: (name: string) => string | null       // demo name → repo posix path or null
  docLink: (href: string) => string | null        // "/docs/components/base/dialog" → relative repo link or null
  componentsList: () => string                    // Markdown list for <ComponentsList />
}
export interface ConvertResult {
  markdown: string
  title: string
  description: string
  demos: DemoRef[]
  unconverted: { line: number; text: string }[]
}
export function convertMdx(source: string, ctx: ConvertContext): ConvertResult
```

Rules (spec §5 step 3, modeled on upstream `apps/v4/lib/llm.ts`):
- Frontmatter (`gray-matter`) → `# <title>` + blank + `<description>`; other frontmatter dropped.
- Fenced code blocks are copied verbatim; no rule applies inside them.
- `<ComponentPreview … name="x" … />` → `Demo: \`<demoPath(x)>\`` (or `Demo: \`x\` (not imported)` if null); pushes a `DemoRef` with the latest `##`/`###` heading as `section`.
- `<ComponentSource … name="x" … title="t" … />` → `Source: \`<t or components/ui/x.tsx>\``.
- `<CodeTabs>`, `</CodeTabs>`, `<Tabs …>`, `</Tabs>`, `<TabsList>…</TabsList>` (including `<TabsTrigger>` lines) removed; `<TabsContent value="v">` → `**<label of v>**` where labels come from the preceding `<TabsTrigger value="v">Label</TabsTrigger>`; `</TabsContent>` removed.
- `<Steps …>` / `</Steps>` removed; `<Step>text</Step>` → `N. text` with N counting from 1 inside each Steps block.
- `<Callout …>body</Callout>` (single or multi-line) → `> **Note:** body` (each line prefixed `> `); `title="T"` → `> **T:** body`.
- `<LinkedCard href="h" …>…</LinkedCard>` → `- [<inner text without tags>](<h>)`.
- `<ComponentsList … />` → `ctx.componentsList()`.
- Markdown links `](/docs/...)` → `ctx.docLink(href)` or `](https://ui.shadcn.com/docs/...) (online)`.
- Any remaining line outside code fences that starts with `<` + capital letter or `</` + capital letter is kept and recorded in `unconverted`.

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from "vitest"
import { convertMdx, type ConvertContext } from "../mdx-to-md"

const ctx: ConvertContext = {
  file: "content/docs/components/base/button.mdx",
  demoPath: (n) => (n === "missing" ? null : `registry/examples/${n}.tsx`),
  docLink: (h) => (h === "/docs/components/base/dialog" ? "../dialog/docs.official.md" : null),
  componentsList: () => "- [Button](../button/docs.official.md)",
}

const MDX = `---
title: Button
description: Displays a button.
base: base
---

<ComponentPreview
  name="button-demo"
  previewClassName="h-auto"
/>

## Installation

<CodeTabs>

<TabsList>
  <TabsTrigger value="cli">Command</TabsTrigger>
  <TabsTrigger value="manual">Manual</TabsTrigger>
</TabsList>
<TabsContent value="cli">

\`\`\`bash
npx shadcn@latest add button
\`\`\`

</TabsContent>
<TabsContent value="manual">

<Steps className="mb-0 pt-2">

<Step>Install deps</Step>

<ComponentSource name="button" title="components/ui/button.tsx" />

<Step>Update imports</Step>

</Steps>

</TabsContent>

</CodeTabs>

## Outline

<ComponentPreview styleName="base-rhea" name="button-outline" />

<Callout title="Heads up">
Use with [Dialog](/docs/components/base/dialog) and [Theming](/docs/theming).
</Callout>

<ComponentPreview name="missing" />

\`\`\`tsx
<Button asChild>untouched</Button>
\`\`\`

<Mystery prop />
`

describe("convertMdx", () => {
  const out = convertMdx(MDX, ctx)
  it("renders title and description", () => {
    expect(out.markdown.startsWith("# Button\n\nDisplays a button.\n")).toBe(true)
    expect(out.title).toBe("Button")
  })
  it("turns previews into demo paths with sections", () => {
    expect(out.markdown).toContain("Demo: `registry/examples/button-outline.tsx`")
    expect(out.demos).toEqual([
      { name: "button-demo", section: "", path: "registry/examples/button-demo.tsx", referenced: true },
      { name: "button-outline", section: "Outline", path: "registry/examples/button-outline.tsx", referenced: true },
      { name: "missing", section: "Outline", path: "", referenced: true },
    ])
    expect(out.markdown).toContain("Demo: `missing` (not imported)")
  })
  it("flattens tabs and steps", () => {
    expect(out.markdown).toContain("**Command**")
    expect(out.markdown).toContain("**Manual**")
    expect(out.markdown).toContain("1. Install deps")
    expect(out.markdown).toContain("2. Update imports")
    expect(out.markdown).not.toMatch(/<\/?(CodeTabs|TabsList|TabsTrigger|TabsContent|Steps|Step)\b/)
  })
  it("renders component source as a path", () => {
    expect(out.markdown).toContain("Source: `components/ui/button.tsx`")
  })
  it("converts callouts and links", () => {
    expect(out.markdown).toContain("> **Heads up:** Use with [Dialog](../dialog/docs.official.md) and [Theming](https://ui.shadcn.com/docs/theming) (online).")
  })
  it("leaves code fences untouched", () => {
    expect(out.markdown).toContain("<Button asChild>untouched</Button>")
  })
  it("reports unknown JSX", () => {
    expect(out.unconverted).toEqual([{ line: expect.any(Number), text: "<Mystery prop />" }])
    expect(out.markdown).toContain("<Mystery prop />")
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/mdx-to-md.test.ts`

- [ ] **Step 3: Implement**

```ts
import matter from "gray-matter"
import type { DemoRef } from "./types"

export interface ConvertContext {
  file: string
  demoPath: (name: string) => string | null
  docLink: (href: string) => string | null
  componentsList: () => string
}
export interface ConvertResult {
  markdown: string
  title: string
  description: string
  demos: DemoRef[]
  unconverted: { line: number; text: string }[]
}

const attr = (tag: string, name: string) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1] ?? null

export function convertMdx(source: string, ctx: ConvertContext): ConvertResult {
  const { data, content } = matter(source.replace(/\r\n/g, "\n"))
  const title = String(data.title ?? "")
  const description = String(data.description ?? "")
  const demos: DemoRef[] = []
  const unconverted: { line: number; text: string }[] = []

  // Split into code-fence and prose segments.
  const segments: { code: boolean; text: string }[] = []
  const fence = /^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm
  let last = 0
  for (const m of content.matchAll(fence)) {
    segments.push({ code: false, text: content.slice(last, m.index) })
    segments.push({ code: true, text: m[0] })
    last = m.index! + m[0].length
  }
  segments.push({ code: false, text: content.slice(last) })

  let section = ""
  const tabLabels = new Map<string, string>()
  let stepN = 0

  const prose = (text: string): string => {
    // Multi-line self-closing tags → single line, so line rules can match.
    text = text.replace(/<(ComponentPreview|ComponentSource|ComponentsList)\b[\s\S]*?\/>/g, (t) => t.replace(/\s*\n\s*/g, " "))
    // Callouts (possibly multi-line).
    text = text.replace(/<Callout\b([^>]*)>([\s\S]*?)<\/Callout>/g, (_a, attrs: string, body: string) => {
      const label = attr(attrs, "title") ?? "Note"
      const lines = body.trim().split("\n").map((l) => l.trim())
      return lines.map((l, i) => (i === 0 ? `> **${label}:** ${l}` : `> ${l}`)).join("\n")
    })
    // LinkedCard.
    text = text.replace(/<LinkedCard\b([^>]*)>([\s\S]*?)<\/LinkedCard>/g, (_a, attrs: string, inner: string) => {
      const label = inner.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim()
      return `- [${label}](${attr(attrs, "href") ?? "#"})`
    })
    // TabsList blocks: harvest labels then drop.
    text = text.replace(/<TabsList\b[^>]*>([\s\S]*?)<\/TabsList>/g, (_a, inner: string) => {
      for (const t of inner.matchAll(/<TabsTrigger\b[^>]*value="([^"]+)"[^>]*>([\s\S]*?)<\/TabsTrigger>/g)) tabLabels.set(t[1], t[2].trim())
      return ""
    })

    const out: string[] = []
    for (const line of text.split("\n")) {
      const t = line.trim()
      const h = t.match(/^#{2,3}\s+(.+)$/)
      if (h) section = h[1].trim()

      if (/^<ComponentPreview\b/.test(t)) {
        const name = attr(t, "name") ?? ""
        const p = ctx.demoPath(name)
        demos.push({ name, section, path: p ?? "", referenced: true })
        out.push(p ? `Demo: \`${p}\`` : `Demo: \`${name}\` (not imported)`)
        continue
      }
      if (/^<ComponentSource\b/.test(t)) {
        const name = attr(t, "name") ?? ""
        out.push(`Source: \`${attr(t, "title") ?? `components/ui/${name}.tsx`}\``)
        continue
      }
      if (/^<ComponentsList\b/.test(t)) {
        out.push(ctx.componentsList())
        continue
      }
      if (/^<\/?(CodeTabs|Tabs)\b[^>]*>$/.test(t) || /^<\/TabsContent>$/.test(t)) continue
      const tc = t.match(/^<TabsContent\b[^>]*value="([^"]+)"[^>]*>$/)
      if (tc) {
        out.push(`**${tabLabels.get(tc[1]) ?? tc[1]}**`)
        continue
      }
      if (/^<Steps\b[^>]*>$/.test(t)) {
        stepN = 0
        continue
      }
      if (/^<\/Steps>$/.test(t)) continue
      const st = t.match(/^<Step>([\s\S]*)<\/Step>$/)
      if (st) {
        out.push(`${++stepN}. ${st[1].trim()}`)
        continue
      }
      if (/^<\/?[A-Z]/.test(t)) unconverted.push({ line: 0, text: t })
      out.push(line)
    }
    return out.join("\n").replace(/\]\((\/docs\/[^)\s]+)\)/g, (_a, href: string) => {
      const local = ctx.docLink(href)
      return local ? `](${local})` : `](https://ui.shadcn.com${href}) (online)`
    })
  }

  const body = segments.map((s) => (s.code ? s.text : prose(s.text))).join("")
  const markdown = `# ${title}\n\n${description}\n\n${body.replace(/\n{3,}/g, "\n\n").trim()}\n`

  // Fill real line numbers for unconverted entries.
  const lines = markdown.split("\n")
  for (const u of unconverted) u.line = lines.findIndex((l) => l.trim() === u.text) + 1
  return { markdown, title, description, demos, unconverted }
}
```

- [ ] **Step 4: Run tests; fix until PASS**

Run: `npx vitest run scripts/sync/__tests__/mdx-to-md.test.ts`
Expected: PASS. If the callout link assertion fails only due to link order (links are rewritten after callout), keep the implementation order: callout → lines → link rewrite.

- [ ] **Step 5: Commit**

```bash
git add scripts/sync/mdx-to-md.ts scripts/sync/__tests__/mdx-to-md.test.ts
git commit -m "feat(sync): MDX to Markdown converter with demo refs

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 9: UI install reconciliation and dependency scan

**Files:**
- Create: `scripts/sync/ui-install.ts`, `scripts/sync/deps-scan.ts`
- Test: `scripts/sync/__tests__/deps-scan.test.ts`, `scripts/sync/__tests__/ui-install.test.ts`

**Interfaces:**
- Produces:
  - `parseUiItemNames(upstreamDir: string): { names: string[]; fileless: string[] }` — `type: "registry:ui"` entries from `CODE.baseUi/_registry.ts`; entries without any `path:` in their `files` (upstream `form`) go to `fileless` and are never installed (reported as `uiFileless`).
  - `installUi(names: string[]): void` — runs `npx shadcn add <names…> -y -o` with `cwd` = repo root.
  - `reconcileUi(names: string[]): { missingLocally: string[]; extraLocally: string[] }` — compares with `components/ui/*.tsx` basenames.
  - `scanPackages(files: string[]): string[]` — sorted unique npm package names imported by the given absolute file paths.
  - `missingPackages(pkgs: string[], packageJson: { dependencies?: Record<string,string>; devDependencies?: Record<string,string> }): string[]`
  - `installPackages(pkgs: string[]): void` — `npm install --save-exact <pkgs…>`.
  - `pinExactVersions(): boolean` (in `scripts/lib/pin-versions.ts`) — rewrites every `^`/`~` range in `package.json` to the installed exact version (same logic as Task 1 Step 3); returns true if it changed anything, in which case the caller runs `npm install` once. `shadcn add` installs missing packages with caret ranges, so sync calls this after `installUi` and `installPackages`.

- [ ] **Step 1: Write failing tests**

`deps-scan.test.ts`:

```ts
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
```

`ui-install.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { parseUiItemNames } from "../ui-install"

describe("parseUiItemNames", () => {
  it("reads registry:ui names", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "ui-"))
    const ui = path.join(dir, "apps/v4/registry/bases/base/ui")
    fs.mkdirSync(ui, { recursive: true })
    fs.writeFileSync(path.join(ui, "_registry.ts"), `export const ui = [
  { name: "button", type: "registry:ui", files: [{ path: "ui/button.tsx", type: "registry:ui" }] },
  { name: "sonner", type: "registry:ui", files: [{ path: "ui/sonner.tsx", type: "registry:ui" }] },
  { name: "form", type: "registry:ui" },
  { name: "helper", type: "registry:lib", files: [{ path: "lib/helper.ts", type: "registry:lib" }] },
]`)
    expect(parseUiItemNames(dir)).toEqual({ names: ["button", "sonner"], fileless: ["form"] })
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/deps-scan.test.ts scripts/sync/__tests__/ui-install.test.ts`

- [ ] **Step 3: Implement `deps-scan.ts`**

```ts
import { execFileSync } from "node:child_process"
import { builtinModules } from "node:module"
import { readText, repoRoot } from "../lib/paths"
import { cmp } from "../lib/sort"

// Statement-level only, so JSX like <Input id="time-from" /> is never read as an import.
const SPECS = [
  /^\s*(?:import|export)\b[^"';]*?\bfrom\s*["']([^"'\n]+)["']/gm,
  /^\s*import\s*["']([^"'\n]+)["']/gm,
  /\bimport\s*\(\s*["']([^"'\n]+)["']\s*\)/g,
]
const NPM_NAME = /^(@[a-z0-9-~][\w.~-]*\/)?[a-z0-9-~][\w.~-]*$/
const BUILTIN = new Set(builtinModules)

function pkgName(spec: string): string | null {
  if (spec.startsWith(".") || spec.startsWith("@/") || spec.startsWith("node:") || spec.startsWith("/")) return null
  const parts = spec.split("/")
  const name = spec.startsWith("@") ? parts.slice(0, 2).join("/") : parts[0]
  return BUILTIN.has(name) || !NPM_NAME.test(name) ? null : name
}

export function importSpecifiers(text: string): string[] {
  return SPECS.flatMap((re) => [...text.matchAll(re)].map((m) => m[1]))
}

export function scanPackages(files: string[]): string[] {
  const out = new Set<string>()
  for (const f of files) {
    for (const spec of importSpecifiers(readText(f))) {
      const n = pkgName(spec)
      if (n) out.add(n)
    }
  }
  return [...out].sort(cmp)
}

export function missingPackages(pkgs: string[], pj: { dependencies?: Record<string, string>; devDependencies?: Record<string, string> }): string[] {
  const have = new Set([...Object.keys(pj.dependencies ?? {}), ...Object.keys(pj.devDependencies ?? {})])
  return pkgs.filter((p) => !have.has(p))
}

export function installPackages(pkgs: string[]): void {
  if (!pkgs.length) return
  execFileSync("npm", ["install", "--save-exact", ...pkgs], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
}
```

- [ ] **Step 4: Implement `ui-install.ts`**

```ts
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import path from "node:path"
import { CODE } from "./config"
import { readText, repoRoot, fromRoot } from "../lib/paths"
import { cmp } from "../lib/sort"

export function parseUiItemNames(upstreamDir: string): { names: string[]; fileless: string[] } {
  const text = readText(path.join(upstreamDir, CODE.baseUi, "_registry.ts"))
  const starts = [...text.matchAll(/name:\s*"([^"]+)",\s*type:\s*"([^"]+)"/g)]
  const names: string[] = []
  const fileless: string[] = []
  starts.forEach((m, i) => {
    if (m[2] !== "registry:ui") return
    const segment = text.slice(m.index, i + 1 < starts.length ? starts[i + 1].index : text.length)
    ;(/path:\s*"/.test(segment) ? names : fileless).push(m[1])
  })
  return { names: [...new Set(names)].sort(cmp), fileless: [...new Set(fileless)].sort(cmp) }
}

export function installUi(names: string[]): void {
  execFileSync("npx", ["shadcn", "add", ...names, "-y", "-o"], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
}

export function reconcileUi(names: string[]): { missingLocally: string[]; extraLocally: string[] } {
  const local = fs.readdirSync(fromRoot("components", "ui")).filter((f) => f.endsWith(".tsx")).map((f) => f.replace(/\.tsx$/, ""))
  const want = new Set(names)
  const have = new Set(local)
  return {
    missingLocally: names.filter((n) => !have.has(n)).sort(),
    extraLocally: local.filter((n) => !want.has(n)).sort(),
  }
}
```

Note for the executor: if upstream `_registry.ts` puts `type` before `name` or on another line, adjust the regex to `/\{[^{}]*?name:\s*"([^"]+)"[^{}]*?type:\s*"registry:ui"[^{}]*?\}/g` and keep the test passing; verify against the real file with `npx tsx -e "import('./scripts/sync/ui-install.ts').then(m=>console.log(m.parseUiItemNames(process.argv[1])))" <upstreamDir>` — expected 64 `names` including `sonner`, and `fileless: ["form"]`.

`scripts/lib/pin-versions.ts`:

```ts
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import { fromRoot, readText, repoRoot, writeText } from "./paths"

export function pinExactVersions(): boolean {
  const pj = JSON.parse(readText(fromRoot("package.json")))
  let changed = false
  for (const k of ["dependencies", "devDependencies"]) {
    for (const [n, v] of Object.entries<string>(pj[k] ?? {})) {
      if (!/^[\^~]/.test(v)) continue
      const installed = fromRoot("node_modules", n, "package.json")
      if (!fs.existsSync(installed)) continue
      pj[k][n] = JSON.parse(readText(installed)).version
      changed = true
    }
  }
  if (changed) {
    writeText(fromRoot("package.json"), JSON.stringify(pj, null, 2))
    execFileSync("npm", ["install"], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
  }
  return changed
}
```

- [ ] **Step 5: Run tests**

Run: `npx vitest run scripts/sync/__tests__/deps-scan.test.ts scripts/sync/__tests__/ui-install.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add scripts/sync/ui-install.ts scripts/sync/deps-scan.ts scripts/sync/__tests__
git commit -m "feat(sync): ui install reconciliation and npm dependency scan

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 10: Generated `api.md`

**Files:**
- Create: `scripts/sync/gen-api.ts`
- Test: `scripts/sync/__tests__/gen-api.test.ts`

**Interfaces:**
- Produces:
  - `extractApi(uiFileAbs: string): UiApi`
  - `renderApiMd(item: string, apis: UiApi[]): string`

```ts
export interface UiApi {
  file: string                                     // posix "components/ui/button.tsx"
  exports: string[]                                // names in the export block
  variants: Record<string, Record<string, string[]>> // cva name → variant key → option names
  defaultVariants: Record<string, Record<string, string>>
  primitives: { module: string; docsUrl: string }[] // "@base-ui/react/button" → https://base-ui.com/react/components/button
  props: Record<string, { own: string[]; baseUi: string[]; dom: string[] }> // per exported component
}
```

Props come from the TypeScript checker: for each exported function component, take the first parameter's type, enumerate its properties, and classify each by its declaration file: declared in the ui file → `own`; in `node_modules/@base-ui/` → `baseUi`; elsewhere (React DOM typings) → counted in `domCount`.

- [ ] **Step 1: Write failing test (runs against the real installed `components/ui/button.tsx`)**

```ts
import { describe, expect, it } from "vitest"
import { extractApi, renderApiMd } from "../gen-api"
import { fromRoot } from "../../lib/paths"

describe("extractApi(button)", () => {
  const api = extractApi(fromRoot("components", "ui", "button.tsx"))
  it("finds exports and cva variants", () => {
    expect(api.exports).toEqual(expect.arrayContaining(["Button", "buttonVariants"]))
    expect(api.variants.buttonVariants.variant).toEqual(expect.arrayContaining(["default", "outline", "ghost", "destructive", "link", "secondary"]))
    expect(api.variants.buttonVariants.size).toEqual(expect.arrayContaining(["default", "sm", "lg", "icon"]))
    expect(api.defaultVariants.buttonVariants).toEqual({ variant: "default", size: "default" })
  })
  it("finds the Base UI primitive", () => {
    expect(api.primitives).toEqual([{ module: "@base-ui/react/button", docsUrl: "https://base-ui.com/react/components/button" }])
  })
  it("classifies props", () => {
    expect(api.props.Button.own).toEqual(expect.arrayContaining(["variant", "size"]))
    expect(api.props.Button.baseUi).toEqual(expect.arrayContaining(["render", "className"]))
    expect(api.props.Button.dom.length).toBeGreaterThan(10)
    expect(api.props.Button.dom).toEqual(expect.arrayContaining(["onClick", "disabled"]))
  })
  it("renders markdown", () => {
    const md = renderApiMd("button", [api])
    expect(md).toContain("# Button — API (generated)")
    expect(md).toContain("| variant | default, outline")
    expect(md).toContain("`render`")
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/gen-api.test.ts`

- [ ] **Step 3: Implement**

```ts
import ts from "typescript"
import path from "node:path"
import { fromRoot, rel, toPosix } from "../lib/paths"
import { cmp } from "../lib/sort"

export interface UiApi {
  file: string
  exports: string[]
  variants: Record<string, Record<string, string[]>>
  defaultVariants: Record<string, Record<string, string>>
  primitives: { module: string; docsUrl: string }[]
  props: Record<string, { own: string[]; baseUi: string[]; dom: string[] }>
}

let program: ts.Program | null = null
let programFiles: string[] = []

function getProgram(files: string[]): ts.Program {
  const key = files.slice().sort()
  if (program && key.every((f) => programFiles.includes(f))) return program
  const cfgPath = fromRoot("tsconfig.json")
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, path.dirname(cfgPath))
  program = ts.createProgram({ rootNames: key, options: { ...parsed.options, noEmit: true } })
  programFiles = key
  return program
}

export function extractApi(uiFileAbs: string, allFiles: string[] = [uiFileAbs]): UiApi {
  const prog = getProgram(allFiles)
  const checker = prog.getTypeChecker()
  const sf = prog.getSourceFile(uiFileAbs)!
  const api: UiApi = { file: rel(uiFileAbs), exports: [], variants: {}, defaultVariants: {}, primitives: [], props: {} }

  const literalKeys = (o: ts.ObjectLiteralExpression) =>
    o.properties.filter(ts.isPropertyAssignment).map((p) => (p.name as ts.Identifier | ts.StringLiteral).text)

  sf.forEachChild((node) => {
    if (ts.isImportDeclaration(node)) {
      const mod = (node.moduleSpecifier as ts.StringLiteral).text
      const m = mod.match(/^@base-ui\/react\/(.+)$/)
      if (m) api.primitives.push({ module: mod, docsUrl: `https://base-ui.com/react/components/${m[1]}` })
    }
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const e of node.exportClause.elements) api.exports.push(e.name.text)
    }
    if (ts.isVariableStatement(node)) {
      for (const d of node.declarationList.declarations) {
        const init = d.initializer
        if (!init || !ts.isCallExpression(init) || init.expression.getText(sf) !== "cva") continue
        const name = (d.name as ts.Identifier).text
        const opts = init.arguments[1]
        if (!opts || !ts.isObjectLiteralExpression(opts)) continue
        for (const p of opts.properties.filter(ts.isPropertyAssignment)) {
          const key = (p.name as ts.Identifier).text
          if (key === "variants" && ts.isObjectLiteralExpression(p.initializer)) {
            api.variants[name] = {}
            for (const v of p.initializer.properties.filter(ts.isPropertyAssignment)) {
              if (ts.isObjectLiteralExpression(v.initializer)) api.variants[name][(v.name as ts.Identifier).text] = literalKeys(v.initializer)
            }
          }
          if (key === "defaultVariants" && ts.isObjectLiteralExpression(p.initializer)) {
            api.defaultVariants[name] = {}
            for (const v of p.initializer.properties.filter(ts.isPropertyAssignment)) {
              api.defaultVariants[name][(v.name as ts.Identifier).text] = (v.initializer as ts.StringLiteral).text
            }
          }
        }
      }
    }
  })

  const moduleSym = checker.getSymbolAtLocation(sf)
  for (const exp of moduleSym ? checker.getExportsOfModule(moduleSym) : []) {
    if (!/^[A-Z]/.test(exp.name)) continue
    const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp
    const decl = target.valueDeclaration ?? target.declarations?.[0]
    if (!decl) continue
    const sigs = checker.getTypeOfSymbolAtLocation(target, decl).getCallSignatures()
    const param = sigs[0]?.getParameters()[0]
    if (!param) continue
    const propsType = checker.getTypeOfSymbolAtLocation(param, decl)
    const entry = { own: [] as string[], baseUi: [] as string[], dom: [] as string[] }
    for (const prop of propsType.getProperties()) {
      const file = toPosix(prop.declarations?.[0]?.getSourceFile().fileName ?? "")
      if (file === toPosix(uiFileAbs)) entry.own.push(prop.name)
      else if (file.includes("/node_modules/@base-ui/")) entry.baseUi.push(prop.name)
      else entry.dom.push(prop.name)
    }
    entry.own.sort(cmp)
    entry.baseUi.sort(cmp)
    entry.dom.sort(cmp)
    api.props[exp.name] = entry
  }
  api.exports.sort()
  return api
}

const titleCase = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")

export function renderApiMd(item: string, apis: UiApi[]): string {
  const out: string[] = [`# ${titleCase(item)} — API (generated)`, "", "> Generated from installed source and type definitions. Do not edit.", ""]
  for (const a of apis) {
    out.push(`## \`${a.file}\``, "", `Exports: ${a.exports.map((e) => `\`${e}\``).join(", ")}`, "")
    for (const p of a.primitives) out.push(`Base UI primitive: \`${p.module}\` — ${p.docsUrl} (online)`)
    if (a.primitives.length) out.push("")
    for (const [cva, keys] of Object.entries(a.variants)) {
      out.push(`### Variants: \`${cva}\``, "", "| key | options | default |", "|---|---|---|")
      for (const [k, opts] of Object.entries(keys)) out.push(`| ${k} | ${opts.join(", ")} | ${a.defaultVariants[cva]?.[k] ?? ""} |`)
      out.push("")
    }
    for (const [comp, p] of Object.entries(a.props)) {
      out.push(`### \`${comp}\` props`, "")
      out.push(`- shadcn-level: ${p.own.length ? p.own.map((x) => `\`${x}\``).join(", ") : "none"}`)
      out.push(`- Base UI: ${p.baseUi.length ? p.baseUi.map((x) => `\`${x}\``).join(", ") : "none"}`)
      out.push(`- DOM/React (${p.dom.length}): ${p.dom.map((x) => `\`${x}\``).join(", ")}`, "")
    }
  }
  return out.join("\n")
}
```

- [ ] **Step 4: Run tests; adjust classification if needed**

Run: `npx vitest run scripts/sync/__tests__/gen-api.test.ts`
Expected: PASS. If `variant`/`size` are classified as `domCount` because they come from `VariantProps<typeof buttonVariants>` (declared in `class-variance-authority`), extend the rule: properties whose declaration file contains `/class-variance-authority/` count as `own` (not `dom`). Re-run until PASS.

- [ ] **Step 5: Commit**

```bash
git add scripts/sync/gen-api.ts scripts/sync/__tests__/gen-api.test.ts
git commit -m "feat(sync): generate api.md from ui source and types

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 11: Generated item files, indexes, manifest, tokens, versions, report

**Files:**
- Create: `scripts/sync/gen-item-files.ts`, `scripts/sync/gen-indexes.ts`, `scripts/sync/gen-manifest.ts`, `scripts/sync/report.ts`, `scripts/sync/guide-stamps.ts`, `scripts/guide-stamp.ts`
- Test: `scripts/sync/__tests__/generators.test.ts`

**Interfaces:**
- Consumes: `Item`, `Manifest`, `SyncReport`, `DemoRef`, `UiApi`, `approxTokens`, `sha256`.
- Produces:
  - `renderExamplesMd(item: Item, showcasePath: string | null, blocksUsing: string[]): string`
  - `renderDepsMd(item: Item, hooksLib: string[], registryNames: Set<string>): string` — registry install lines only for items that exist in the local registry: the item itself if it is a registry item, otherwise one line per `uiFiles` basename that is.
  - `renderIndexMd(items: Item[], tokensByPath: Record<string, number>): string`
  - `renderLlmsTxt(items: Item[], guides: { path: string; title: string }[]): string`
  - `renderDemoMap(paths: string[]): string` — TS module source for `app/_generated/demos.ts`
  - `renderTokensMd(globalsCss: string, uiSources: Record<string, string>): string`
  - `renderVersionsMd(versions: Record<string, string>): string`
  - `renderReport(r: SyncReport, m: Manifest): string`
  - `readStamps(): Record<string, Record<string, string>>`; `writeStamp(item: string, inputs: string[]): void`; `staleGuides(stamps, hashes): { item: string; changedInputs: string[] }[]`
  - `guideInputs(item: Item): string[]` — `[docPath, apiPath, ...demo paths, ...uiFiles]` (posix, existing only)

- [ ] **Step 1: Write failing tests**

```ts
import { describe, expect, it } from "vitest"
import type { Item } from "../types"
import { renderExamplesMd, renderDepsMd } from "../gen-item-files"
import { renderIndexMd, renderLlmsTxt, renderDemoMap } from "../gen-indexes"
import { renderTokensMd } from "../gen-manifest"
import { staleGuides } from "../guide-stamps"

const item: Item = {
  name: "dialog", kind: "component", title: "Dialog", description: "A window overlaid.",
  docPath: "reference/components/dialog/docs.official.md",
  demos: [
    { name: "dialog-demo", section: "", path: "registry/examples/dialog-demo.tsx", referenced: true },
    { name: "dialog-close-button", section: "Custom close button", path: "registry/examples/dialog-close-button.tsx", referenced: true },
    { name: "dialog-extra", section: "", path: "registry/examples/dialog-extra.tsx", referenced: false },
  ],
  showcase: "registry/showcase/dialog-example.tsx", blocks: ["preview"],
  uiFiles: ["components/ui/dialog.tsx", "components/ui/button.tsx"], npmDeps: ["@base-ui/react", "lucide-react"], adapted: false,
}

describe("item files", () => {
  it("examples.md lists sections, unreferenced demos, showcase, blocks", () => {
    const md = renderExamplesMd(item, item.showcase, ["preview"])
    expect(md).toContain("| Custom close button | `registry/examples/dialog-close-button.tsx` |")
    expect(md).toContain("## Unreferenced demos")
    expect(md).toContain("`registry/examples/dialog-extra.tsx`")
    expect(md).toContain("`registry/showcase/dialog-example.tsx`")
    expect(md).toContain("`registry/blocks/preview/`")
  })
  it("deps.md lists files, packages, registry install", () => {
    const md = renderDepsMd(item, [], new Set(["dialog", "button"]))
    expect(md).toContain("npx shadcn add <REF_ROOT>/public/r/dialog.json")
    const composite = renderDepsMd({ ...item, name: "data-table", uiFiles: ["components/ui/table.tsx", "components/ui/button.tsx"] }, [], new Set(["table", "button"]))
    expect(composite).toContain("npx shadcn add <REF_ROOT>/public/r/table.json <REF_ROOT>/public/r/button.json")
    expect(composite).not.toContain("data-table.json")
    expect(md).toContain("- `components/ui/dialog.tsx`")
    expect(md).toContain("npm install @base-ui/react lucide-react")
  })
})

describe("indexes", () => {
  it("INDEX.md has one line per item with token estimate", () => {
    const md = renderIndexMd([item], { "reference/components/dialog/AI-GUIDE.md": 1200 })
    expect(md).toContain("| [dialog](components/dialog/) | component | A window overlaid. | ~1200 |")
  })
  it("llms.txt follows the llms.txt shape", () => {
    const txt = renderLlmsTxt([item], [{ path: "reference/guides/forms/react-hook-form.official.md", title: "React Hook Form" }])
    expect(txt.startsWith("# shadcn/ui Base UI reference\n\n> ")).toBe(true)
    expect(txt).toContain("- [Dialog](components/dialog/AI-GUIDE.md): A window overlaid.")
  })
  it("demo map uses posix import paths without extension", () => {
    const ts = renderDemoMap(["registry/examples/dialog-demo.tsx"])
    expect(ts).toContain(`"registry/examples/dialog-demo.tsx": () => import("@/registry/examples/dialog-demo"),`)
  })
})

describe("tokens", () => {
  it("lists css variables with users", () => {
    const css = `:root {\n  --primary: oklch(0.2 0 0);\n  --radius: 0.625rem;\n}\n.dark {\n  --primary: oklch(0.9 0 0);\n}`
    const md = renderTokensMd(css, { "components/ui/button.tsx": `className="bg-primary text-primary-foreground"` })
    expect(md).toContain("| `--primary` | `oklch(0.2 0 0)` | `oklch(0.9 0 0)` | button |")
    expect(md).toContain("| `--radius` | `0.625rem` |  |  |")
  })
})

describe("stale guides", () => {
  it("flags only changed inputs", () => {
    const stamps = { dialog: { "a.md": "1", "b.tsx": "2" } }
    expect(staleGuides(stamps, { "a.md": "1", "b.tsx": "3" })).toEqual([{ item: "dialog", changedInputs: ["b.tsx"] }])
    expect(staleGuides(stamps, { "a.md": "1", "b.tsx": "2" })).toEqual([])
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/generators.test.ts`

- [ ] **Step 3: Implement `gen-item-files.ts`**

```ts
import type { Item } from "./types"

export function renderExamplesMd(item: Item, showcasePath: string | null, blocksUsing: string[]): string {
  const out = [`# ${item.title} — Examples index (generated)`, "", "> Every official demo for this item. Code lives at the listed paths; read only what you need.", ""]
  const referenced = item.demos.filter((d) => d.referenced && d.path)
  out.push("## Documented demos", "", "| Section | File |", "|---|---|")
  for (const d of referenced) out.push(`| ${d.section || "(intro)"} | \`${d.path}\` |`)
  const unref = item.demos.filter((d) => !d.referenced)
  if (unref.length) {
    out.push("", "## Unreferenced demos", "", "Official demo files not linked from the doc page.", "")
    for (const d of unref) out.push(`- \`${d.path}\``)
  }
  if (showcasePath) out.push("", "## Showcase (all variants)", "", `- \`${showcasePath}\``)
  if (blocksUsing.length) {
    out.push("", "## Blocks using this item", "")
    for (const b of blocksUsing) out.push(`- \`registry/blocks/${b}/\``)
  }
  return out.join("\n")
}

export function renderDepsMd(item: Item, hooksLib: string[], registryNames: Set<string>): string {
  const targets = registryNames.has(item.name) && item.kind !== "ai-element"
    ? [item.name]
    : item.uiFiles.map((f) => f.replace(/^components\/ui\//, "").replace(/\.tsx$/, "")).filter((n) => registryNames.has(n))
  return [
    `# ${item.title} — Dependencies (generated)`,
    "",
    "## Install offline from the local registry (preferred)",
    "",
    "```bash",
    targets.length ? `npx shadcn add ${targets.map((t) => `<REF_ROOT>/public/r/${t}.json`).join(" ")}` : "# no local registry item; use manual copy below",
    "```",
    "",
    "## Manual copy (fallback)",
    "",
    "Copy these files into the same paths in the target project (do not overwrite existing files without diffing):",
    "",
    ...[...item.uiFiles, ...hooksLib].map((f) => `- \`${f}\``),
    "",
    "Then install npm packages from the internal mirror:",
    "",
    "```bash",
    `npm install ${item.npmDeps.join(" ")}`,
    "```",
  ].join("\n")
}
```

- [ ] **Step 4: Implement `gen-indexes.ts`**

```ts
import type { Item } from "./types"
import { cmp } from "../lib/sort"

const dirOf = (i: Item) => (i.kind === "ai-element" ? `ai-elements/${i.name}` : `components/${i.name}`)

export function renderIndexMd(items: Item[], tokensByPath: Record<string, number>): string {
  const out = [
    "# Reference index",
    "",
    "One line per item. Open the item folder and read only the file you need:",
    "`AI-GUIDE.md` (how to use, authored) · `docs.official.md` (official text) · `api.md` · `examples.md` · `deps.md`.",
    "Task-based lookup: [TASKS.md](TASKS.md).",
    "",
    "| Item | Kind | Purpose | Guide tokens |",
    "|---|---|---|---|",
  ]
  for (const i of [...items].sort((a, b) => cmp(a.name, b.name))) {
    const guide = `reference/${dirOf(i)}/AI-GUIDE.md`
    const t = tokensByPath[guide]
    out.push(`| [${i.name}](${dirOf(i)}/) | ${i.kind}${i.adapted ? " (adapted)" : ""} | ${i.description} | ${t ? `~${t}` : "—"} |`)
  }
  return out.join("\n")
}

/** hasGuide(i): whether reference/<dir>/AI-GUIDE.md exists; otherwise link docs.official.md (generated tier) or api.md (ui-only). */
export function renderLlmsTxt(items: Item[], guides: { path: string; title: string }[], hasGuide: (i: Item) => boolean = () => true): string {
  const link = (i: Item) => `${dirOf(i)}/${hasGuide(i) ? "AI-GUIDE.md" : i.docPath ? "docs.official.md" : "api.md"}`
  const out = [
    "# shadcn/ui Base UI reference",
    "",
    "> Offline reference for building new Next.js/Vite projects with shadcn/ui (Base UI, base-nova). Start with AGENTS.md at the repo root.",
    "",
    "## Components",
    "",
  ]
  for (const i of items.filter((x) => x.kind !== "ai-element")) out.push(`- [${i.title}](${link(i)}): ${i.description}`)
  out.push("", "## AI Elements", "")
  for (const i of items.filter((x) => x.kind === "ai-element")) out.push(`- [${i.title}](${link(i)}): ${i.description}`)
  out.push("", "## Guides", "")
  for (const g of guides) out.push(`- [${g.title}](${g.path.replace(/^reference\//, "")})`)
  out.push("", "## Changelog", "", "- [Upstream changelog entries](changelog/)")
  return out.join("\n")
}

export function renderDemoMap(paths: string[]): string {
  const lines = [
    "// Generated by scripts/sync. Do not edit.",
    "export const demos: Record<string, () => Promise<Record<string, unknown>>> = {",
  ]
  for (const p of [...paths].sort()) lines.push(`  "${p}": () => import("@/${p.replace(/\.tsx?$/, "")}"),`)
  lines.push("}")
  return lines.join("\n")
}
```

- [ ] **Step 5: Implement `gen-manifest.ts` (tokens and versions)**

```ts
export function renderTokensMd(globalsCss: string, uiSources: Record<string, string>): string {
  const block = (sel: string) => {
    const m = globalsCss.match(new RegExp(`${sel.replace(".", "\\.")}\\s*\\{([\\s\\S]*?)\\}`))
    const vars: Record<string, string> = {}
    for (const v of m?.[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g) ?? []) vars[v[1]] = v[2].trim()
    return vars
  }
  const light = block(":root")
  const dark = block(".dark")
  const out = [
    "# Theme tokens (generated)",
    "",
    "> From `app/globals.css`. Usage notes: [tokens.guide.md](tokens.guide.md).",
    "",
    "| Variable | Light | Dark | Used by (components/ui) |",
    "|---|---|---|---|",
  ]
  for (const name of Object.keys(light)) {
    const token = name.slice(2)
    const users = Object.entries(uiSources)
      .filter(([, src]) => new RegExp(`(?:bg|text|border|ring|fill|stroke|outline|from|to|via|shadow)-${token}(?![\\w-])`).test(src))
      .map(([f]) => f.replace(/^components\/ui\//, "").replace(/\.tsx$/, ""))
      .sort()
    out.push(`| \`${name}\` | \`${light[name]}\` | ${dark[name] ? `\`${dark[name]}\`` : ""} | ${users.join(", ")} |`)
  }
  return out.join("\n")
}

export function renderVersionsMd(versions: Record<string, string>): string {
  const out = ["# Verified versions (generated)", "", "The reference was verified with these exact versions. The target project's own package.json wins; if a copied item needs a newer version, state it and ask before upgrading.", "", "| Package | Version |", "|---|---|"]
  for (const [k, v] of Object.entries(versions).sort()) out.push(`| ${k} | ${v} |`)
  return out.join("\n")
}
```

- [ ] **Step 6: Implement `guide-stamps.ts` and `scripts/guide-stamp.ts`**

`scripts/sync/guide-stamps.ts`:

```ts
import fs from "node:fs"
import { fromRoot, readText, writeText } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"
import type { Item } from "./types"

const FILE = () => fromRoot("reference", "guide-stamps.json")

export function readStamps(): Record<string, Record<string, string>> {
  return fs.existsSync(FILE()) ? JSON.parse(readText(FILE())) : {}
}

export function guideInputs(item: Item): string[] {
  const dir = item.kind === "ai-element" ? `reference/ai-elements/${item.name}` : `reference/components/${item.name}`
  return [item.docPath, `${dir}/api.md`, ...item.demos.map((d) => d.path), ...item.uiFiles]
    .filter((p): p is string => !!p && fs.existsSync(fromRoot(p)))
}

/** `key` is `itemKey(item)`, e.g. "dialog" or "ai-elements/message". */
export function writeStamp(key: string, inputs: string[]): void {
  const stamps = readStamps()
  stamps[key] = Object.fromEntries(inputs.map((p) => [p, sha256(readText(fromRoot(p)))]))
  const sorted = Object.fromEntries(Object.entries(stamps).sort(([a], [b]) => cmp(a, b)))
  writeText(FILE(), JSON.stringify(sorted, null, 2))
}

export function staleGuides(stamps: Record<string, Record<string, string>>, hashes: Record<string, string>): { item: string; changedInputs: string[] }[] {
  const out: { item: string; changedInputs: string[] }[] = []
  for (const [item, inputs] of Object.entries(stamps)) {
    const changed = Object.entries(inputs).filter(([p, h]) => hashes[p] !== h).map(([p]) => p).sort()
    if (changed.length) out.push({ item, changedInputs: changed })
  }
  return out.sort((a, b) => cmp(a.item, b.item))
}
```

`scripts/guide-stamp.ts`:

```ts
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
```

- [ ] **Step 7: Implement `report.ts`**

```ts
import type { Manifest, SyncReport } from "./types"

const list = (title: string, rows: string[]) => (rows.length ? [`## ${title} (${rows.length})`, "", ...rows.map((r) => `- ${r}`), ""] : [`## ${title} (0)`, ""])

export function renderReport(r: SyncReport, m: Manifest): string {
  return [
    "# Sync report (generated)",
    "",
    `- Release: ${m.release}`,
    `- Upstream: ${m.upstream.repo} @ \`${m.upstream.commit}\``,
    `- shadcn CLI: ${m.cli}`,
    `- Compared with: ${m.baseline ? `\`${m.baseline.commit}\`` : "nothing (initial import)"}`,
    "",
    ...list("Added", r.added),
    ...list("Removed", r.removed),
    ...list("Changed", r.changed),
    ...list("Excluded by source map", r.excluded),
    ...list("Unresolved imports", r.unresolvedImports.map((u) => `\`${u.file}\` → \`${u.specifier}\``)),
    ...list("Unconverted MDX", r.unconvertedMdx.map((u) => `\`${u.file}:${u.line}\` \`${u.text}\``)),
    ...list("Rewrites and adaptations", r.rewrites.map((x) => `\`${x.file}\`: ${x.note}`)),
    ...list("Overrides", r.overrides.map((o) => `\`${o.file}\`: ${o.status}`)),
    ...list("Quarantined (not imported)", r.quarantined.map((q) => `\`${q.file}\`: ${q.reason}`)),
    ...list("New npm packages", r.newPackages),
    ...list("UI items missing locally", r.uiMismatch.missingLocally),
    ...list("UI items extra locally", r.uiMismatch.extraLocally),
    ...list("Upstream ui entries without files (not installable)", r.uiFileless),
    ...list("UI drift (live registry changed installed files)", r.uiDrift),
    ...list("Guides needing review", r.staleGuides.map((s) => `${s.item}: ${s.changedInputs.map((c) => `\`${c}\``).join(", ")}`)),
  ].join("\n")
}
```

- [ ] **Step 8: Run tests**

Run: `npx vitest run scripts/sync/__tests__/generators.test.ts`
Expected: PASS.

- [ ] **Step 9: Commit**

```bash
git add scripts/sync scripts/guide-stamp.ts
git commit -m "feat(sync): generators for item files, indexes, tokens, versions, report, guide stamps

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 12: Sync orchestrator

**Files:**
- Create: `scripts/sync/index.ts`, `scripts/sync/docs.ts`
- Test: `scripts/sync/__tests__/docs.test.ts`

**Interfaces:**
- Consumes: everything from Tasks 4–11.
- Produces:
  - CLI `npm run sync -- [--commit <sha>] [--only <item,item>] [--release <tag>] [--skip-install] [--upstream-dir <path>] [--print-hash <generated path>]`
    - `--only`: limit item/guide docs and demos to the named items (plus their demos/showcase/blocks); used for the P1 subset.
    - `--upstream-dir`: reuse an existing checkout instead of fetching (offline dev of the pipeline).
  - `convertDocs(upstreamDir, ctx): { items: Item[]; guides: {path,title}[]; unconverted; excluded: string[] }` in `docs.ts`.

Orchestration order (spec §5):

1. `fetchUpstream` (or `--upstream-dir`).
2. Remove generated dirs: `registry/`, `reference/components/*/{docs.official,api,examples,deps}.md`, `reference/ai-elements/*/{…}`, `reference/guides/**/*.official.md`, `reference/{changelog,blocks,charts,official-skills}/`, `.claude/skills/shadcn/`, `app/_generated/`, `public/r/`, `registry.json` (authored files untouched).
3. `importCode` → `registry/**`; record pre-override hashes; `applyOverrides`.
4. Vendor skills: copy `skills/shadcn/**` → `.claude/skills/shadcn/`, `skills/migrate-radix-to-base/**` → `reference/official-skills/migrate-radix-to-base/` (verbatim).
5. `convertDocs` → `docs.official.md` per item, `*.official.md` per guide, changelog files; `Item` objects (demos from doc refs + unreferenced demos whose name starts with `<item>-`; showcase `<item>-example`; blocks whose `registryDependencies` include the item).
6. Unless `--skip-install`: `parseUiItemNames` → `installUi` → `reconcileUi`.
7. `scanPackages` over `registry/**` + `components/ui/**` → `installPackages(missingPackages(...))`; per-item `npmDeps` = packages imported by its `uiFiles`.
8. Per item: `api.md` (`extractApi` for each ui file), `examples.md`, `deps.md`. Add `ui-only` items for ui files with no doc page (e.g. `sonner`): `api.md` + `deps.md` only, under `reference/components/<name>/`.
9. `tokens.md` from `app/globals.css` + ui sources; `VERSIONS.md` from installed `node_modules/*/package.json` for: next, react, react-dom, vite (if present), tailwindcss, @base-ui/react, lucide-react, recharts, shadcn, typescript.
10. Demo map `app/_generated/demos.ts` (examples + showcase + charts + block `page.tsx` files); `app/_generated/routes.json` (`{ components: string[]; aiElements: string[]; blocks: string[]; charts: string[]; guides: string[] }`).
11. `INDEX.md`, `llms.txt`, `reference/blocks/INDEX.md`, `reference/charts/INDEX.md` (one line each with path).
12. Local registry: `genRegistry` from Task 16. Until Task 16 lands this step is a comment; Task 16 Step 4 enables it.
13. Hash every generated file → `manifest.hashes`; release = `--release` or previous manifest's release when commit unchanged, else `YYYY.MM` of the upstream commit date (`git log -1 --format=%cs`) with `.N` suffix if that tag already appears in `CHANGELOG.md`.
14. Diff against previous manifest → added/removed/changed; `uiDrift` = ui files whose hash changed while commit unchanged; `staleGuides`.
15. Write `manifest.json` (keys sorted, 2-space JSON), `SYNC-REPORT.md`, `LICENSE-shadcn.md` (copy upstream `LICENSE.md`).

- [ ] **Step 1: Write failing test for `convertDocs` item assembly**

```ts
import { describe, expect, it } from "vitest"
import path from "node:path"
import fs from "node:fs"
import os from "node:os"
import { convertDocs } from "../docs"

const FIX = path.join(import.meta.dirname, "fixtures", "upstream")

describe("convertDocs", () => {
  it("builds items with referenced and unreferenced demos", () => {
    const docs = path.join(FIX, "apps/v4/content/docs/components/base")
    fs.mkdirSync(docs, { recursive: true })
    fs.writeFileSync(path.join(docs, "button.mdx"), `---\ntitle: Button\ndescription: A button.\n---\n\n## Outline\n\n<ComponentPreview name="button-outline" />\n`)
    const out = fs.mkdtempSync(path.join(os.tmpdir(), "docs-"))
    const res = convertDocs(FIX, {
      outRoot: out,
      demoNames: ["button-outline", "button-extra", "chat-mini"],
      showcaseNames: ["button-example"],
      blocks: [{ name: "login-01", registryDependencies: ["button", "card"] }],
      only: ["button"],
      sections: [{ upstream: "components/base", dest: "components", kind: "item", itemKind: "component", demos: true }],
    })
    const button = res.items.find((i) => i.name === "button")!
    expect(button.demos).toEqual([
      { name: "button-outline", section: "Outline", path: "registry/examples/button-outline.tsx", referenced: true },
      { name: "button-extra", section: "", path: "registry/examples/button-extra.tsx", referenced: false },
    ])
    expect(button.showcase).toBe("registry/showcase/button-example.tsx")
    expect(button.blocks).toEqual(["login-01"])
    expect(button.uiFiles).toEqual(["components/ui/button.tsx"])
    expect(fs.readFileSync(path.join(out, "reference/components/button/docs.official.md"), "utf8")).toContain("Demo: `registry/examples/button-outline.tsx`")
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/sync/__tests__/docs.test.ts`

- [ ] **Step 3: Implement `docs.ts`**

```ts
import fs from "node:fs"
import path from "node:path"
import { CODE, DOC_SECTIONS, EXCLUDED_DOCS, OUT, type DocSection } from "./config"
import { cmp } from "../lib/sort"
import { convertMdx } from "./mdx-to-md"
import { readText, toPosix, writeText, fromRoot } from "../lib/paths"
import type { DemoRef, Item } from "./types"

export interface DocsOptions {
  outRoot: string
  demoNames: string[]
  showcaseNames: string[]
  blocks: { name: string; registryDependencies: string[] }[]
  only?: string[]
  sections?: DocSection[]   // defaults to DOC_SECTIONS; tests pass a subset
}

export function convertDocs(upstreamDir: string, o: DocsOptions) {
  const items: Item[] = []
  const guides: { path: string; title: string; demos: DemoRef[] }[] = []
  const changelog: { path: string; title: string }[] = []
  const unconverted: { file: string; line: number; text: string }[] = []
  const excluded: string[] = []
  const demoSet = new Set(o.demoNames)
  const itemDirs = new Map<string, string>() // "/docs/components/base/dialog" → "reference/components/dialog/docs.official.md"

  const sections = o.sections ?? DOC_SECTIONS
  // Pass 1: compute link targets for every doc page.
  for (const s of sections) {
    const dir = path.join(upstreamDir, CODE.docs, s.upstream)
    if (!fs.existsSync(dir)) continue
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort(cmp)) {
      const slug = f.replace(/\.mdx$/, "")
      const route = s.upstream === "(root)" ? `/docs/${slug}` : `/docs/${s.upstream}/${slug}`.replace(/\/index$/, "")
      const dest = s.kind === "item" ? `${OUT.reference}/${s.dest}/${slug}/docs.official.md` : `${OUT.reference}/${s.dest}/${slug}.official.md`
      itemDirs.set(route, dest)
    }
  }

  for (const s of sections) {
    const dir = path.join(upstreamDir, CODE.docs, s.upstream)
    if (!fs.existsSync(dir)) throw new Error(`Upstream doc section missing: ${s.upstream}`)
    for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".mdx")).sort(cmp)) {
      const upstreamRel = `${s.upstream}/${f}`
      if (EXCLUDED_DOCS.includes(upstreamRel)) {
        excluded.push(upstreamRel)
        continue
      }
      const slug = f.replace(/\.mdx$/, "")
      if (o.only && s.kind === "item" && !o.only.includes(s.itemKind === "ai-element" ? `ai-elements/${slug}` : slug)) continue
      const dest = itemDirs.get(s.upstream === "(root)" ? `/docs/${slug}` : `/docs/${s.upstream}/${slug}`.replace(/\/index$/, ""))!
      const destDir = path.posix.dirname(dest)
      const res = convertMdx(readText(path.join(dir, f)), {
        file: `${CODE.docs}/${upstreamRel}`,
        demoPath: (n) => (demoSet.has(n) ? `${OUT.examples}/${n}.tsx` : o.showcaseNames.includes(n) ? `${OUT.showcase}/${n}.tsx` : null),
        docLink: (href) => {
          const target = itemDirs.get(href.split("#")[0])
          return target ? toPosix(path.posix.relative(destDir, target)) : null
        },
        componentsList: () =>
          [...itemDirs.entries()].filter(([r]) => r.startsWith("/docs/components/base/")).map(([r, t]) => `- [${r.split("/").pop()}](${path.posix.relative(destDir, t)})`).join("\n"),
      })
      writeText(path.join(o.outRoot, dest), res.markdown)
      for (const u of res.unconverted) unconverted.push({ file: dest, ...u })

      if (s.kind === "item") {
        const uiFile = `components/ui/${slug}.tsx`
        items.push({
          name: slug,
          kind: s.itemKind!,
          title: res.title,
          description: res.description,
          docPath: dest,
          demos: res.demos, // unreferenced demos are assigned after all pages are read
          showcase: o.showcaseNames.includes(`${slug}-example`) ? `${OUT.showcase}/${slug}-example.tsx` : null,
          blocks: o.blocks.filter((b) => b.registryDependencies.includes(slug)).map((b) => b.name).sort(),
          uiFiles: fs.existsSync(fromRoot(uiFile)) ? [uiFile] : [],
          npmDeps: [],
          adapted: false,
        })
      } else if (s.kind === "changelog") {
        changelog.push({ path: dest, title: res.title })
      } else {
        guides.push({ path: dest, title: res.title, demos: res.demos })
      }
    }
  }

  // Unreferenced demos: referenced by NO doc page. Assign each to the item with the longest
  // matching name prefix (components win ties over AI Elements), e.g. context-menu-x → context-menu.
  const referenced = new Set([...items, ...guides].flatMap((x) => x.demos.map((d) => d.name)))
  const candidates = [...items].sort((a, b) => b.name.length - a.name.length || (a.kind === "component" ? -1 : 1))
  for (const n of o.demoNames) {
    if (referenced.has(n)) continue
    const owner = candidates.find((i) => n === i.name || n.startsWith(`${i.name}-`))
    owner?.demos.push({ name: n, section: "", path: `${OUT.examples}/${n}.tsx`, referenced: false })
  }
  return { items, guides, changelog, unconverted, excluded }
}
```

Note: `uiFiles` for composite items (data-table, date-picker, AI Elements) is filled in `index.ts` from the union of `@/components/ui/*` imports found in the item's demos.

- [ ] **Step 4: Implement `index.ts`**

```ts
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { execFileSync } from "node:child_process"
import { CODE, OUT, UPSTREAM_REPO } from "./config"
import { fetchUpstream } from "./fetch-upstream"
import { importCode, parseBlockRegistry } from "./import-code"
import { applyOverrides } from "./overrides"
import { convertDocs } from "./docs"
import { parseUiItemNames, installUi, reconcileUi } from "./ui-install"
import { scanPackages, missingPackages, installPackages, importSpecifiers } from "./deps-scan"
import { pinExactVersions } from "../lib/pin-versions"
import { extractApi, renderApiMd } from "./gen-api"
import { renderExamplesMd, renderDepsMd } from "./gen-item-files"
import { renderIndexMd, renderLlmsTxt, renderDemoMap } from "./gen-indexes"
import { renderTokensMd, renderVersionsMd } from "./gen-manifest"
import { renderReport } from "./report"
import { readStamps, staleGuides } from "./guide-stamps"
import { fromRoot, listFiles, readText, rel, writeText, repoRoot } from "../lib/paths"
import { sha256 } from "../lib/hash"
import { cmp } from "../lib/sort"
import { approxTokens } from "../lib/tokens"
import { itemKey, type Item, type Manifest, type SyncReport } from "./types"

function arg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`)
  return i >= 0 ? process.argv[i + 1] : undefined
}
const flag = (name: string) => process.argv.includes(`--${name}`)

const GENERATED_DIRS = ["registry", "reference/changelog", "reference/blocks", "reference/charts", "reference/official-skills", ".claude/skills/shadcn", "app/_generated", "public/r"]
const GENERATED_FILE = /(docs\.official|api|examples|deps)\.md$|\.official\.md$/

function clean() {
  for (const d of GENERATED_DIRS) fs.rmSync(fromRoot(d), { recursive: true, force: true })
  for (const f of listFiles(fromRoot("reference"), (f) => GENERATED_FILE.test(f))) fs.rmSync(f)
  fs.rmSync(fromRoot("registry.json"), { force: true })
}

function copyTree(src: string, dest: string) {
  for (const f of listFiles(src)) {
    const out = path.join(dest, path.relative(src, f))
    fs.mkdirSync(path.dirname(out), { recursive: true })
    fs.copyFileSync(f, out)
  }
}

function main() {
  const root = repoRoot()
  const prev: Manifest | null = fs.existsSync(fromRoot("reference/manifest.json")) ? JSON.parse(readText(fromRoot("reference/manifest.json"))) : null
  const only = arg("only")?.split(",")
  const up = arg("upstream-dir") ? { dir: arg("upstream-dir")!, commit: execFileSync("git", ["rev-parse", "HEAD"], { cwd: arg("upstream-dir")!, encoding: "utf8" }).trim() } : fetchUpstream({ commit: arg("commit") })

  clean()

  // 3. code
  const imp = importCode(up.dir, root, { only })
  const overrides = applyOverrides(root, imp.rewrittenHashes)
  // An override may rescue a quarantined file: treat it as imported from here on.
  for (const o of overrides) {
    if (imp.files.includes(o.file)) continue
    imp.files.push(o.file)
    if (o.file.startsWith(`${OUT.examples}/`) && o.file.endsWith(".tsx")) imp.demoNames.push(path.posix.basename(o.file, ".tsx"))
    if (o.file.startsWith(`${OUT.charts}/`)) imp.chartNames.push(path.posix.basename(o.file, ".tsx"))
  }
  imp.files.sort(cmp)
  imp.demoNames.sort(cmp)
  imp.chartNames.sort(cmp)

  // 4. skills
  copyTree(path.join(up.dir, CODE.skillShadcn), fromRoot(OUT.skillShadcn))
  copyTree(path.join(up.dir, CODE.skillMigrate), fromRoot(OUT.skillMigrate))

  // 6. ui install (before docs so uiFiles resolve)
  const { names: uiNames, fileless: uiFileless } = parseUiItemNames(up.dir)
  if (!flag("skip-install")) installUi(uiNames)
  const uiMismatch = reconcileUi(uiNames)
  const uiInstalled = uiNames.filter((n) => fs.existsSync(fromRoot(`components/ui/${n}.tsx`)))

  // 5. docs
  const blocks = parseBlockRegistry(up.dir).filter((b) => imp.blockNames.includes(b.name)) // drops quarantined blocks
  const docs = convertDocs(up.dir, { outRoot: root, demoNames: imp.demoNames, showcaseNames: imp.showcaseNames, blocks, only })

  // composite uiFiles from demo imports
  const uiImport = /["']@\/components\/ui\/([\w-]+)["']/g
  for (const it of docs.items) {
    const set = new Set(it.uiFiles)
    for (const d of it.demos.filter((d) => d.path)) {
      for (const m of readText(fromRoot(d.path)).matchAll(uiImport)) set.add(`components/ui/${m[1]}.tsx`)
    }
    it.uiFiles = [...set].filter((f) => fs.existsSync(fromRoot(f))).sort()
    it.adapted = it.demos.some((d) => imp.rewrites.some((r) => r.file === d.path && r.note.startsWith("style ")))
  }

  // ui-only items
  const documented = new Set(docs.items.map((i) => i.name))
  const uiOnly: Item[] = uiNames.filter((n) => !documented.has(n) && fs.existsSync(fromRoot(`components/ui/${n}.tsx`)) && (!only || only.includes(n))).map((n) => ({
    name: n, kind: "ui-only", title: n, description: "UI file without an official doc page.", docPath: null, demos: [], showcase: null, blocks: [], uiFiles: [`components/ui/${n}.tsx`], npmDeps: [], adapted: false,
  }))
  const items = [...docs.items, ...uiOnly].sort((a, b) => cmp(a.name, b.name))

  // 7. packages
  const codeFiles = [
    ...listFiles(fromRoot("registry"), (f) => /\.(tsx|ts)$/.test(f)),
    ...listFiles(fromRoot("components/ui")),
    ...listFiles(fromRoot("reference"), (f) => /[\\/]snippets[\\/][^\\/]+\.tsx$/.test(f)),
  ]
  const pj = JSON.parse(readText(fromRoot("package.json")))
  const newPackages = missingPackages(scanPackages(codeFiles), pj)
  installPackages(newPackages)
  pinExactVersions() // shadcn add / npm may have written caret ranges
  // Local closure: everything an item's ui files AND demos pull in via @/hooks, @/lib, @/registry/_support (transitively, .ts or .tsx).
  const resolveLocal = (spec: string): string | null => {
    const m = spec.match(/^@\/((?:hooks|lib|registry\/_support)\/.+)$/)
    if (!m) return null
    return ["", ".ts", ".tsx", "/index.ts", "/index.tsx"].map((x) => m[1] + x).find((c) => fs.existsSync(fromRoot(c)) && fs.statSync(fromRoot(c)).isFile()) ?? null
  }
  const closure = (start: string[]): string[] => {
    const seen = new Set<string>()
    const stack = [...start]
    while (stack.length) {
      const f = stack.pop()!
      if (seen.has(f) || !fs.existsSync(fromRoot(f))) continue
      seen.add(f)
      for (const spec of importSpecifiers(readText(fromRoot(f)))) {
        const local = resolveLocal(spec)
        if (local) stack.push(local)
      }
    }
    return [...seen].sort(cmp)
  }
  const itemClosure = new Map(items.map((it) => [itemKey(it), closure([...it.uiFiles, ...it.demos.filter((d) => d.path).map((d) => d.path)])]))
  for (const it of items) it.npmDeps = scanPackages(itemClosure.get(itemKey(it))!.map((f) => fromRoot(f))).filter((p) => p !== "react" && p !== "react-dom")

  // 8. per-item files
  const allUi = listFiles(fromRoot("components/ui"))
  for (const it of items) {
    const dir = it.kind === "ai-element" ? `reference/ai-elements/${it.name}` : `reference/components/${it.name}`
    const own = it.uiFiles.filter((f) => f === `components/ui/${it.name}.tsx`)
    const apiFiles = own.length ? own : it.uiFiles
    writeText(fromRoot(dir, "api.md"), renderApiMd(it.name, apiFiles.map((f) => extractApi(fromRoot(f), allUi))))
    if (it.kind !== "ui-only") writeText(fromRoot(dir, "examples.md"), renderExamplesMd(it, it.showcase, it.blocks))
    // Files to copy besides ui files: hooks, lib, and support files reached from the item's ui files and demos.
    const hooksLib = itemClosure.get(itemKey(it))!.filter((p) => /^(hooks|lib|registry\/_support)\//.test(p))
    writeText(fromRoot(dir, "deps.md"), renderDepsMd(it, hooksLib, new Set(uiInstalled)))
  }

  // 9. tokens, versions
  const uiSources = Object.fromEntries(allUi.map((f) => [rel(f), readText(f)]))
  writeText(fromRoot("reference/theming/tokens.md"), renderTokensMd(readText(fromRoot("app/globals.css")), uiSources))
  const versionOf = (p: string) => (fs.existsSync(fromRoot("node_modules", p, "package.json")) ? JSON.parse(readText(fromRoot("node_modules", p, "package.json"))).version : null)
  const versions: Record<string, string> = {}
  for (const p of ["next", "react", "react-dom", "vite", "tailwindcss", "@base-ui/react", "lucide-react", "recharts", "shadcn", "typescript"]) {
    const v = versionOf(p)
    if (v) versions[p] = v
  }
  writeText(fromRoot("reference/VERSIONS.md"), renderVersionsMd(versions))

  // 10. demo map + routes
  const blockPages = imp.files.filter((f) => /^registry\/blocks\/[^/]+\/page\.tsx$/.test(f))
  const demoPaths = imp.files.filter((f) => /^registry\/(examples|showcase|charts)\/[^/]+\.tsx$/.test(f)).concat(blockPages)
  writeText(fromRoot("app/_generated/demos.ts"), renderDemoMap(demoPaths))
  writeText(fromRoot("app/_generated/routes.json"), JSON.stringify({
    components: items.filter((i) => i.kind !== "ai-element").map((i) => i.name),
    aiElements: items.filter((i) => i.kind === "ai-element").map((i) => i.name),
    blocks: imp.blockNames,
    charts: imp.chartNames,
    guides: docs.guides.map((g) => g.path.replace(/^reference\/guides\//, "").replace(/\.official\.md$/, "")),
  }, null, 2))

  // 11. indexes
  const tokensByPath: Record<string, number> = {}
  for (const f of listFiles(fromRoot("reference"), (f) => f.endsWith("AI-GUIDE.md"))) tokensByPath[rel(f)] = approxTokens(readText(f))
  writeText(fromRoot("reference/INDEX.md"), renderIndexMd(items, tokensByPath))
  const dirOfItem = (i: Item) => (i.kind === "ai-element" ? `reference/ai-elements/${i.name}` : `reference/components/${i.name}`)
  writeText(fromRoot("reference/llms.txt"), renderLlmsTxt(items, docs.guides, (i) => fs.existsSync(fromRoot(dirOfItem(i), "AI-GUIDE.md"))))
  writeText(fromRoot("reference/blocks/INDEX.md"), ["# Blocks (generated)", "", ...blocks.map((b) => `- \`registry/blocks/${b.name}/\` — uses ${b.registryDependencies.join(", ")}`)].join("\n"))
  writeText(fromRoot("reference/charts/INDEX.md"), ["# Charts (generated, adapted from new-york-v4)", "", ...imp.chartNames.map((c) => `- \`registry/charts/${c}.tsx\``)].join("\n"))

  // 12. local registry: enabled in Task 16

  // 13–15. manifest + report
  fs.copyFileSync(path.join(up.dir, "LICENSE.md"), fromRoot("reference/LICENSE-shadcn.md"))
  const generated = [
    ...listFiles(fromRoot("registry")), ...listFiles(fromRoot("app/_generated")), ...listFiles(fromRoot(".claude/skills/shadcn")),
    ...listFiles(fromRoot("reference"), (f) => GENERATED_FILE.test(f) || /reference[\\/](changelog|blocks|charts|official-skills)[\\/]/.test(f)),
    fromRoot("reference/INDEX.md"), fromRoot("reference/llms.txt"), fromRoot("reference/VERSIONS.md"), fromRoot("reference/theming/tokens.md"),
    ...allUi,
  ]
  const hashes = Object.fromEntries(generated.map((f) => [rel(f), sha256(readText(f))]).sort(([a], [b]) => cmp(a, b)))
  const commitDate = execFileSync("git", ["log", "-1", "--format=%cs"], { cwd: up.dir, encoding: "utf8" }).trim()
  const release = arg("release") ?? (prev && prev.upstream.commit === up.commit ? prev.release : nextRelease(commitDate))
  const manifest: Manifest = {
    release,
    upstream: { repo: UPSTREAM_REPO, commit: up.commit },
    cli: versions.shadcn,
    items,
    blocks: blocks.map((b) => ({ name: b.name, files: imp.files.filter((f) => f.startsWith(`registry/blocks/${b.name}/`)), registryDependencies: b.registryDependencies })),
    charts: imp.chartNames.map((c) => ({ name: c, path: `registry/charts/${c}.tsx`, adapted: true as const })),
    guides: docs.guides,
    changelog: docs.changelog,
    hashes,
    packages: scanPackages(codeFiles),
    only: only ?? null,
    excluded: docs.excluded,
    // A subset (--only) sync is never a baseline: the first full sync reports as "initial import".
    baseline: !prev || prev.only ? null : prev.upstream.commit === up.commit ? prev.baseline : { commit: prev.upstream.commit, hashes: prev.hashes, packages: prev.packages },
  }
  const base = manifest.baseline
  const prevHashes = base?.hashes ?? {}
  const report: SyncReport = {
    added: Object.keys(hashes).filter((k) => !(k in prevHashes)),
    removed: Object.keys(prevHashes).filter((k) => !(k in hashes)),
    changed: Object.keys(hashes).filter((k) => k in prevHashes && prevHashes[k] !== hashes[k]),
    excluded: docs.excluded,
    unresolvedImports: imp.unresolvedImports,
    unconvertedMdx: docs.unconverted,
    rewrites: imp.rewrites,
    overrides,
    quarantined: imp.quarantined.filter((q) => !overrides.some((o) => o.file === q.file)),
    newPackages: base ? manifest.packages.filter((p) => !base.packages.includes(p)) : [],
    uiMismatch,
    uiFileless,
    uiDrift: prev && prev.upstream.commit === up.commit ? Object.keys(hashes).filter((k) => k.startsWith("components/ui/") && prev.hashes[k] && prev.hashes[k] !== hashes[k]) : [],
    staleGuides: staleGuides(readStamps(), hashes),
  }
  // No baseline (first sync, or re-sync of the first commit): summarize instead of listing every file.
  if (!base) report.added = [`${report.added.length} files (initial import)`]
  writeText(fromRoot("reference/manifest.json"), JSON.stringify(manifest, null, 2))
  writeText(fromRoot("reference/SYNC-REPORT.md"), renderReport(report, manifest))
  console.log(`sync done: ${items.length} items, ${imp.files.length} code files, release ${release}`)
}

function nextRelease(commitDate: string): string {
  const base = commitDate.slice(0, 7).replace("-", ".")
  const changelog = fs.existsSync(fromRoot("CHANGELOG.md")) ? readText(fromRoot("CHANGELOG.md")) : ""
  if (!changelog.includes(`## ${base}`)) return base
  let n = 2
  while (changelog.includes(`## ${base}.${n}`)) n++
  return `${base}.${n}`
}

if (process.argv.includes("--print-hash")) {
  // Hash of the rewritten UPSTREAM content (before overrides), computed in a temp dir.
  const dir = arg("upstream-dir")
  if (!dir) throw new Error("--print-hash needs --upstream-dir <clone>")
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "print-hash-"))
  const res = importCode(dir, tmp)
  const target = arg("print-hash")!
  if (!res.rewrittenHashes[target]) throw new Error(`not a generated code path: ${target}`)
  console.log(res.rewrittenHashes[target])
} else {
  main()
}
```

- [ ] **Step 5: Run unit tests**

Run: `npx vitest run`
Expected: PASS (all suites).

- [ ] **Step 6: Commit**

```bash
git add scripts/sync
git commit -m "feat(sync): orchestrator and doc assembly

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 13: First subset sync run

**Files:**
- Generated by sync (commit them).

- [ ] **Step 1: Run a subset sync**

```bash
npm run sync -- --only button,dialog,field,ai-elements/chat,ai-elements/tool
```

Expected: exits 0; prints `sync done: …`. `reference/components/button/{docs.official,api,examples,deps}.md` exist; `registry/examples/*.tsx` exist; `reference/SYNC-REPORT.md` exists.

- [ ] **Step 2: Read the report and triage**

Run: `cat reference/SYNC-REPORT.md`
For each "Unresolved imports" entry: if the upstream file exists elsewhere, extend `resolveSupport` roots in `import-code.ts` (and add a fixture test); otherwise leave it reported. For each "Unconverted MDX" entry: add a rule plus a test case to `mdx-to-md.ts` if the construct appears in more than one file; otherwise leave it reported.

- [ ] **Step 3: Typecheck generated code**

Run: `npx tsc --noEmit`
Expected: exit 0. If errors come from missing packages, re-run sync (it installs them). If errors come from rewritten Radix APIs in charts, create an override per `scripts/sync/overrides/README.md` (write the Base UI version of the file; first line `// override-of: <hash from npm run sync -- --upstream-dir <clone> --print-hash <path>>`).

- [ ] **Step 4: Commit the generated subset**

```bash
git add -A
git commit -m "chore(sync): first subset sync

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 5: Idempotency check**

```bash
npm run sync -- --only button,dialog,field,ai-elements/chat,ai-elements/tool --upstream-dir <dir printed by fetch or a kept clone>
git status --porcelain
```

Expected: no output except possibly `package-lock.json`. If other files differ, find the nondeterminism (ordering, timestamps, CRLF) and fix it in the generator, with a unit test asserting sorted output.

To keep a clone for this step, add `--keep` handling: in `fetchUpstream` print the dir (already returned); in `index.ts` log `upstream dir: <dir>` before cleaning. Use that path for `--upstream-dir`.

### Task 14: Website shell

**Files:**
- Create: `app/_site/demo-preview.tsx`, `app/_site/demo-boundary.tsx`, `app/_site/source-view.tsx`, `app/_site/item-tabs.tsx`, `app/_site/markdown.tsx`, `app/_site/data.ts`, `app/page.tsx` (replace), `app/components/[name]/page.tsx`, `app/ai-elements/[name]/page.tsx`, `app/blocks/[name]/page.tsx`, `app/charts/[name]/page.tsx`, `app/guides/[...path]/page.tsx`

**Interfaces:**
- Consumes: `app/_generated/demos.ts` (`demos`), `app/_generated/routes.json`, `reference/manifest.json`, `reference/categories.json` (optional until Task 19; fall back to kind).
- Produces: every route renders demos inside `<div data-demo="<path>">` (used by Playwright in Task 17).

- [ ] **Step 1: `app/_site/data.ts`**

```ts
import fs from "node:fs"
import path from "node:path"
import type { Item, Manifest } from "@/scripts/sync/types"

const root = process.cwd()
export const read = (p: string) => fs.readFileSync(path.join(root, p), "utf8")
export const exists = (p: string) => fs.existsSync(path.join(root, p))

export function manifest(): Manifest {
  return JSON.parse(read("reference/manifest.json"))
}
export function routes(): { components: string[]; aiElements: string[]; blocks: string[]; charts: string[]; guides: string[] } {
  return JSON.parse(read("app/_generated/routes.json"))
}
export function item(name: string, kind: "component" | "ai-element"): Item | undefined {
  return manifest().items.find((i) => i.name === name && (kind === "ai-element" ? i.kind === "ai-element" : i.kind !== "ai-element"))
}
/** Keyed by itemKey: "dialog", "ai-elements/message". */
export function categories(): Record<string, { category: string; tier: string }> {
  return exists("reference/categories.json") ? JSON.parse(read("reference/categories.json")) : {}
}
export function itemDir(i: Item) {
  return i.kind === "ai-element" ? `reference/ai-elements/${i.name}` : `reference/components/${i.name}`
}
export function snippets(i: Item): string[] {
  const dir = path.join(root, itemDir(i), "snippets")
  return fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith(".tsx")).sort().map((f) => `${itemDir(i)}/snippets/${f}`) : []
}
```

- [ ] **Step 2: Demo rendering with an error boundary**

`app/_site/demo-boundary.tsx`:

```tsx
"use client"

import * as React from "react"

export class DemoBoundary extends React.Component<{ path: string; children: React.ReactNode }, { error: string | null }> {
  state = { error: null as string | null }
  static getDerivedStateFromError(e: Error) {
    return { error: e.message }
  }
  render() {
    if (this.state.error)
      return (
        <div data-demo-error={this.props.path} className="rounded-md border border-destructive p-4 text-sm text-destructive">
          Not rendered: {this.state.error}
        </div>
      )
    return this.props.children
  }
}
```

`app/_site/demo-client.tsx` — demos load client-side only (`ssr: false`), so a demo that throws (or is a hook-using file without `"use client"`, e.g. upstream `terminal-error.tsx`) cannot break `next build`; `DemoBoundary` catches its runtime errors in the browser:

```tsx
"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { demos } from "@/app/_generated/demos"
import { DemoBoundary } from "./demo-boundary"
import { DirectionProvider } from "@/components/ui/direction"

type AnyComponent = React.ComponentType<Record<string, never>>

function pick(mod: Record<string, unknown>): AnyComponent {
  if (typeof mod.default === "function") return mod.default as AnyComponent
  const fn = Object.entries(mod).find(([k, v]) => typeof v === "function" && /^[A-Z]/.test(k))
  if (!fn) throw new Error("no component export")
  return fn[1] as AnyComponent
}

const cache = new Map<string, React.ComponentType>()
function loaderFor(path: string): React.ComponentType {
  let C = cache.get(path)
  if (!C) {
    C = dynamic(() => demos[path]().then(pick), {
      ssr: false,
      loading: () => <div data-demo-loading={path} className="text-xs text-muted-foreground">Loading…</div>,
    })
    cache.set(path, C)
  }
  return C
}

export function DemoClient({ path }: { path: string }) {
  if (!demos[path]) return <div data-demo-error={path}>Not imported: {path}</div>
  const Demo = loaderFor(path)
  const rtl = /-rtl\.tsx$/.test(path)
  const inner = (
    <DemoBoundary path={path}>
      <Demo />
    </DemoBoundary>
  )
  return (
    <div data-demo={path} className="flex min-h-32 items-center justify-center rounded-lg border p-6" dir={rtl ? "rtl" : undefined}>
      {rtl ? <DirectionProvider direction="rtl">{inner}</DirectionProvider> : inner}
    </div>
  )
}
```

`app/_site/demo-preview.tsx` (server-side entry used by pages):

```tsx
import { DemoClient } from "./demo-client"

export function DemoPreview({ path }: { path: string }) {
  return <DemoClient path={path} />
}
```

Note: Next.js only allows `ssr: false` inside client components — that is why `dynamic` lives in `demo-client.tsx` (see `node_modules/next/dist/docs/` → lazy loading guide). The `cache` keeps one dynamic component per path so re-renders do not remount demos.

(Verified during plan review: `DirectionProvider` takes `direction`; Base UI `Tabs.Panel` supports `keepMounted`.)

- [ ] **Step 3: Source view, markdown, tabs**

`app/_site/source-view.tsx`:

```tsx
import { read } from "./data"

export function SourceView({ path }: { path: string }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-xs text-muted-foreground">{path}</summary>
      <pre className="mt-2 max-h-96 overflow-auto rounded-md bg-muted p-4 text-xs"><code>{read(path)}</code></pre>
    </details>
  )
}
```

`app/_site/markdown.tsx`:

```tsx
import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function Markdown({ source }: { source: string }) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert [&_pre]:overflow-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-4 [&_table]:text-sm">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{source}</ReactMarkdown>
    </div>
  )
}
```

`app/_site/item-tabs.tsx`:

```tsx
"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function ItemTabs({ official, showcase, guide }: { official: React.ReactNode; showcase: React.ReactNode | null; guide: React.ReactNode | null }) {
  return (
    <Tabs defaultValue="official">
      <TabsList>
        <TabsTrigger value="official">Official</TabsTrigger>
        {showcase && <TabsTrigger value="showcase">Showcase</TabsTrigger>}
        {guide && <TabsTrigger value="guide">Guide patterns (non-official)</TabsTrigger>}
      </TabsList>
      <TabsContent value="official" keepMounted>{official}</TabsContent>
      {showcase && <TabsContent value="showcase" keepMounted>{showcase}</TabsContent>}
      {guide && <TabsContent value="guide" keepMounted>{guide}</TabsContent>}
    </Tabs>
  )
}
```

`keepMounted` keeps every tab's demos in the DOM so Playwright checks them all; executor confirms the prop exists on Base UI `Tabs.Panel` (it does in Base UI 1.x; if renamed, use the current name from the types).

- [ ] **Step 4: Item page (shared by components and ai-elements)**

`app/_site/item-page.tsx`:

```tsx
import { notFound } from "next/navigation"
import { DemoPreview } from "./demo-preview"
import { SourceView } from "./source-view"
import { ItemTabs } from "./item-tabs"
import { exists, item as getItem, read, itemDir, snippets } from "./data"
import { Markdown } from "./markdown"

export async function ItemPage({ name, kind }: { name: string; kind: "component" | "ai-element" }) {
  const it = getItem(name, kind)
  if (!it) notFound()
  const sections = it.demos.filter((d) => d.path)
  const guidePath = `${itemDir(it)}/AI-GUIDE.md`
  const official = (
    <div className="flex flex-col gap-8">
      {sections.map((d) => (
        <section key={d.path}>
          <h3 className="mb-2 text-sm font-medium">{d.section || "Demo"}{d.referenced ? "" : " (unreferenced)"}</h3>
          <DemoPreview path={d.path} />
          <SourceView path={d.path} />
        </section>
      ))}
    </div>
  )
  const showcase = it.showcase ? (
    <div>
      <DemoPreview path={it.showcase} />
      <SourceView path={it.showcase} />
    </div>
  ) : null
  const snips = snippets(it)
  const guide = exists(guidePath) ? (
    <div className="flex flex-col gap-8">
      <Markdown source={read(guidePath)} />
      {snips.map((s) => (
        <section key={s}>
          <DemoPreview path={s} />
          <SourceView path={s} />
        </section>
      ))}
    </div>
  ) : null
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">{it.title}</h1>
      <p className="mb-6 text-muted-foreground">{it.description}</p>
      {it.adapted && <p className="mb-4 text-xs text-muted-foreground">Some upstream previews use the base-rhea style; rendered here with base-nova.</p>}
      <ItemTabs official={official} showcase={showcase} guide={guide} />
    </main>
  )
}
```

Snippet files must also be in the demo map: extend Task 12 step 10 so `renderDemoMap` receives `reference/**/snippets/*.tsx` paths too (add `...listFiles(fromRoot("reference"), (f) => /[\\/]snippets[\\/][^\\/]+\.tsx$/.test(f)).map(rel)` to `demoPaths`). Make that edit in `scripts/sync/index.ts` in this step.

`app/components/[name]/page.tsx`:

```tsx
import { ItemPage } from "@/app/_site/item-page"
import { routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().components.map((name) => ({ name }))
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  return <ItemPage name={name} kind="component" />
}
```

`app/ai-elements/[name]/page.tsx`: identical but `routes().aiElements` and `kind="ai-element"`.

- [ ] **Step 5: Blocks, charts, guides, home**

`app/blocks/[name]/page.tsx`:

```tsx
import { DemoPreview } from "@/app/_site/demo-preview"
import { SourceView } from "@/app/_site/source-view"
import { manifest, routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().blocks.map((name) => ({ name }))
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const b = manifest().blocks.find((x) => x.name === name)!
  const page = `registry/blocks/${name}/page.tsx`
  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">Block: {name}</h1>
      {b.files.includes(page) && <DemoPreview path={page} />}
      {b.files.filter((f) => /\.tsx$/.test(f)).map((f) => <SourceView key={f} path={f} />)}
    </main>
  )
}
```

`app/charts/[name]/page.tsx`:

```tsx
import { DemoPreview } from "@/app/_site/demo-preview"
import { SourceView } from "@/app/_site/source-view"
import { routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().charts.map((name) => ({ name }))
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const p = `registry/charts/${name}.tsx`
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Chart: {name}</h1>
      <p className="mb-4 text-xs text-muted-foreground">Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.</p>
      <DemoPreview path={p} />
      <SourceView path={p} />
    </main>
  )
}
```

`app/guides/[...path]/page.tsx`:

```tsx
import { Markdown } from "@/app/_site/markdown"
import { DemoPreview } from "@/app/_site/demo-preview"
import { SourceView } from "@/app/_site/source-view"
import { exists, manifest, read, routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().guides.map((g) => ({ path: g.split("/") }))
}

export default async function Page({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const base = `reference/guides/${path.join("/")}`
  const guide = `${base}.guide.md`
  return (
    <main className="mx-auto max-w-4xl p-6">
      <Markdown source={read(`${base}.official.md`)} />
      {manifest().guides.find((g) => g.path === `${base}.official.md`)?.demos.filter((d) => d.path).map((d) => (
        <section key={d.path} className="mt-6">
          <h3 className="mb-2 text-sm font-medium">{d.section || "Demo"}</h3>
          <DemoPreview path={d.path} />
          <SourceView path={d.path} />
        </section>
      ))}
      {exists(guide) && (
        <>
          <hr className="my-8" />
          <p className="text-xs text-muted-foreground">Non-official guide</p>
          <Markdown source={read(guide)} />
        </>
      )}
    </main>
  )
}
```

`app/page.tsx`:

```tsx
import Link from "next/link"
import { categories, manifest, routes } from "@/app/_site/data"
import { itemKey, type Item } from "@/scripts/sync/types"

export default function Home() {
  const m = manifest()
  const cats = categories()
  const r = routes()
  const groups = new Map<string, Item[]>()
  for (const it of m.items) {
    const c = cats[itemKey(it)]?.category ?? (it.kind === "ai-element" ? "AI Elements" : "Components")
    groups.set(c, [...(groups.get(c) ?? []), it])
  }
  const href = (i: Item) => (i.kind === "ai-element" ? `/ai-elements/${i.name}` : `/components/${i.name}`)
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">shadcn/ui Base UI reference</h1>
      <p className="mb-8 text-sm text-muted-foreground">Release {m.release} · upstream {m.upstream.commit.slice(0, 7)} · CLI {m.cli}</p>
      {[...groups.entries()].sort().map(([c, names]) => (
        <section key={c} className="mb-6">
          <h2 className="mb-2 font-medium">{c}</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {names.map((i) => <li key={itemKey(i)}><Link className="underline" href={href(i)}>{i.name}</Link></li>)}
          </ul>
        </section>
      ))}
      <section className="mb-6"><h2 className="mb-2 font-medium">Blocks</h2><ul className="flex flex-wrap gap-2 text-sm">{r.blocks.map((b) => <li key={b}><Link className="underline" href={`/blocks/${b}`}>{b}</Link></li>)}</ul></section>
      <section className="mb-6"><h2 className="mb-2 font-medium">Charts (adapted)</h2><ul className="flex flex-wrap gap-2 text-sm">{r.charts.map((c) => <li key={c}><Link className="underline" href={`/charts/${c}`}>{c}</Link></li>)}</ul></section>
      <section><h2 className="mb-2 font-medium">Guides</h2><ul className="flex flex-col gap-1 text-sm">{r.guides.map((g) => <li key={g}><Link className="underline" href={`/guides/${g}`}>{g}</Link></li>)}</ul></section>
    </main>
  )
}
```

- [ ] **Step 6: Build against the subset**

Run: `npm run sync -- --only button,dialog,field,ai-elements/chat,ai-elements/tool --skip-install && npm run build`
Expected: build exit 0; routes `/components/button`, `/components/dialog`, `/components/field`, `/ai-elements/chat`, `/ai-elements/tool` prerendered.

- [ ] **Step 7: Manual look**

Run: `npm run start` and open `http://localhost:3000/components/button`. Expected: Official tab shows every button demo section; Showcase tab shows the button showcase. Stop the server.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(site): minimal verification website (option C)

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 15: Starters (Next.js, Vite)

**Files:**
- Create: `templates/starter-next/**`, `templates/starter-vite/**`

**Interfaces:** Produces two minimal projects used by Task 16 (registry spike) and Task 17 (`verify` starters step). Each contains: `package.json` (exact versions, `engines`), `components.json` (`style: base-nova`, `iconLibrary: lucide`, `rsc: true` for Next / `false` for Vite, aliases `@/components`, `@/lib/utils`, `@/components/ui`, `@/lib`, `@/hooks`), `globals.css`/`index.css` with the same tokens as `app/globals.css`, `lib/utils.ts`, `components/ui/button.tsx`, `components/ui/tooltip.tsx`, a theme provider, `README.md` (English, 15 lines max: what it is, `npm install`, how to add items from `<REF_ROOT>/public/r/`).

- [ ] **Step 1: Generate with the CLI (connected machine)**

```bash
cd "$(node -p "require('os').tmpdir()")"
npx shadcn@4.24.1 init --template next --base base --preset nova --no-monorepo -y --name starter-next
npx shadcn@4.24.1 init --template vite --base base --preset nova --no-monorepo -y --name starter-vite
```

Expected: two projects created. If `--preset nova` is rejected, use `--defaults` for Next and `--preset base-nova` for Vite; confirm `components.json` says `"style": "base-nova"`.

- [ ] **Step 2: Make them offline-safe and minimal**

In each starter:
- Delete `node_modules`, `.git`, lockfile is kept.
- Next: replace `next/font/google` in `app/layout.tsx` with `@fontsource-variable/geist` imports exactly as in Task 3; `npm install --save-exact @fontsource-variable/geist @fontsource-variable/geist-mono`; set `--font-sans`/`--font-mono` as in Task 3 Step 2.
- Vite: ensure `index.html` has no remote `<link>` to fonts; same fontsource imports in `src/main.tsx`.
- Add `TooltipProvider` around the app (`npx shadcn@4.24.1 add tooltip`).
- Pin exact versions with the Task 1 Step 3 one-off command.
- Write the README.

Copy both into `templates/starter-next/` and `templates/starter-vite/` (without `node_modules`).

- [ ] **Step 3: Build both from a clean copy**

```bash
for s in starter-next starter-vite; do
  d="$(mktemp -d)/$s"; cp -r "templates/$s" "$d"; (cd "$d" && npm install && npm run build) || exit 1
done
```

Expected: both builds exit 0.

- [ ] **Step 4: Network-free build check**

Run: `grep -rn "fonts.googleapis\|next/font/google\|https://" templates/starter-*/{app,src,index.html} 2>/dev/null || echo OK`
Expected: `OK` (no remote asset references in source).

- [ ] **Step 5: Commit**

```bash
git add templates
git commit -m "feat: offline Next.js and Vite starters

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 16: Local offline registry — spike and generator

**Files:**
- Create: `scripts/sync/gen-registry.ts`, `scripts/registry-localize.ts` (only if the spike needs it)
- Modify: `scripts/sync/index.ts` (enable step 12)
- Test: `scripts/sync/__tests__/gen-registry.test.ts`

**Interfaces:**
  - Produces: `buildRegistryJson(manifest: Manifest, uiNames: string[], uiImports: Record<string, string[]>, libFiles?: string[]): RegistryJson` and `genRegistry(manifest, uiNames): void` (writes `registry.json`, runs `npx shadcn build`, which writes `public/r/*.json`).

`registry.json` shape (shadcn registry schema):

```json
{
  "$schema": "https://ui.shadcn.com/schema/registry.json",
  "name": "shadcn-reference",
  "homepage": "about:blank",
  "items": [
    {
      "name": "button",
      "type": "registry:ui",
      "dependencies": ["@base-ui/react", "class-variance-authority"],
      "registryDependencies": [],
      "files": [{ "path": "components/ui/button.tsx", "type": "registry:ui" }]
    }
  ]
}
```

`registryDependencies` for ui items: other ui files imported via `@/components/ui/<x>` → `"./<x>.json"` (spike decides the final form). Hooks/lib: items `use-mobile` (`registry:hook`, `hooks/use-mobile.ts`), `utils` (`registry:lib`, `lib/utils.ts`). Blocks: `registry:block` with all files under `registry/blocks/<name>/` mapped to targets `components/<file>` and `app/<name>/page.tsx`.

- [ ] **Step 1: Spike (throwaway, not committed)**

```bash
# in repo root, hand-write a 2-item registry.json: button and dialog (dialog depends on button)
npx shadcn build
ls public/r
```

Then in a fresh copy of `templates/starter-next` (after `npm install`):

```bash
# block network to the shadcn host for the test: set an invalid proxy for the CLI's fetches
HTTPS_PROXY=http://127.0.0.1:9 HTTP_PROXY=http://127.0.0.1:9 npx shadcn add <repo>/public/r/dialog.json -y
```

Record which `registryDependencies` form works offline:
1. `"./button.json"` (relative to the item file)
2. absolute path written at localize time
3. bare name `"button"` (fails offline: resolves to ui.shadcn.com)

Also check that `dependencies` install from npm only (works with the mirror) and that files land at `components/ui/*.tsx`.

Write the outcome into `scripts/sync/gen-registry.ts` header comment (3 lines: tested form, result, date).

**Gate:** If neither form 1 nor 2 installs dialog + button offline, stop this task: delete spike files, set `deps.md` text to manual-copy only (remove the registry section from `renderDepsMd` and its test), and record the decision in `CHANGELOG.md` later (Task 23). Continue with Task 17.

- [ ] **Step 2: Write failing test for the generator (assumes form 1; if form 2 won, expect `"<REF_ROOT>/public/r/button.json"` and add the localize script)**

```ts
import { describe, expect, it } from "vitest"
import { buildRegistryJson } from "../gen-registry"
import type { Manifest } from "../types"

const manifest = {
  items: [
    { name: "dialog", kind: "component", uiFiles: ["components/ui/dialog.tsx", "components/ui/button.tsx"], npmDeps: ["@base-ui/react", "lucide-react"] },
    { name: "button", kind: "component", uiFiles: ["components/ui/button.tsx"], npmDeps: ["@base-ui/react", "class-variance-authority"] },
  ],
  blocks: [
    { name: "login-01", files: ["registry/blocks/login-01/page.tsx", "registry/blocks/login-01/components/login-form.tsx"], registryDependencies: ["button"] },
    { name: "dashboard-01", files: ["registry/blocks/dashboard-01/page.tsx", "registry/blocks/dashboard-01/data.json"], registryDependencies: [] },
  ],
} as unknown as Manifest

describe("buildRegistryJson", () => {
  const reg = buildRegistryJson(manifest, ["button", "dialog"], { "components/ui/dialog.tsx": ["button"], "components/ui/button.tsx": [] }, [], {
    "components/ui/dialog.tsx": ["@base-ui/react", "lucide-react"],
    "components/ui/button.tsx": ["@base-ui/react", "class-variance-authority"],
  })
  it("creates ui items with local registryDependencies", () => {
    const dialog = reg.items.find((i) => i.name === "dialog")!
    expect(dialog.type).toBe("registry:ui")
    expect(dialog.files).toEqual([{ path: "components/ui/dialog.tsx", type: "registry:ui" }])
    expect(dialog.registryDependencies).toEqual(["./button.json"])
    expect(dialog.dependencies).toEqual(["@base-ui/react", "lucide-react"])
  })
  it("creates block items", () => {
    const b = reg.items.find((i) => i.name === "login-01")!
    expect(b.type).toBe("registry:block")
    expect(b.registryDependencies).toEqual(["./button.json"])
    expect(b.files).toContainEqual({ path: "registry/blocks/login-01/page.tsx", type: "registry:page", target: "app/login-01/page.tsx" })
    expect(b.files).toContainEqual({ path: "registry/blocks/login-01/components/login-form.tsx", type: "registry:component", target: "components/login-form.tsx" })
  })
  it("keeps files next to the page beside it", () => {
    const d = reg.items.find((i) => i.name === "dashboard-01")!
    expect(d.files).toContainEqual({ path: "registry/blocks/dashboard-01/data.json", type: "registry:file", target: "app/dashboard-01/data.json" })
  })
})
```

- [ ] **Step 3: Implement**

```ts
// Spike result: registryDependencies "./<name>.json" resolved offline with shadcn 4.24.1 (fill in after Step 1).
import { execFileSync } from "node:child_process"
import { fromRoot, listFiles, readText, rel, repoRoot, writeText } from "../lib/paths"
import { cmp } from "../lib/sort"
import { importSpecifiers, scanPackages } from "./deps-scan"
import type { Manifest } from "./types"

interface RegistryFile { path: string; type: string; target?: string }
interface RegistryItem { name: string; type: string; dependencies: string[]; registryDependencies: string[]; files: RegistryFile[] }
export interface RegistryJson { $schema: string; name: string; homepage: string; items: RegistryItem[] }

const dep = (n: string) => `./${n}.json`

/**
 * uiImports: posix file → local imports it uses, as registry item names:
 *   "@/components/ui/button" → "button", "@/hooks/use-mobile" → "use-mobile", "@/lib/utils" → "utils".
 * libFiles: hooks/*.ts(x) and lib/*.ts(x) to publish as registry:hook / registry:lib items.
 */
/** fileDeps: posix file → npm packages imported by THAT file only (never demo packages such as `next`). */
export function buildRegistryJson(m: Manifest, uiNames: string[], uiImports: Record<string, string[]>, libFiles: string[] = [], fileDeps: Record<string, string[]> = {}): RegistryJson {
  const items: RegistryItem[] = []
  for (const f of [...libFiles].sort(cmp)) {
    const name = f.replace(/^(hooks|lib)\//, "").replace(/\.tsx?$/, "")
    items.push({
      name,
      type: f.startsWith("hooks/") ? "registry:hook" : "registry:lib",
      dependencies: fileDeps[f] ?? [],
      registryDependencies: (uiImports[f] ?? []).filter((d) => d !== name).sort(cmp).map(dep),
      files: [{ path: f, type: f.startsWith("hooks/") ? "registry:hook" : "registry:lib" }],
    })
  }
  for (const n of [...uiNames].sort(cmp)) {
    const file = `components/ui/${n}.tsx`
    items.push({
      name: n,
      type: "registry:ui",
      dependencies: fileDeps[file] ?? [],
      registryDependencies: (uiImports[file] ?? []).filter((d) => d !== n).sort(cmp).map(dep),
      files: [{ path: file, type: "registry:ui" }],
    })
  }
  for (const b of m.blocks) {
    items.push({
      name: b.name,
      type: "registry:block",
      dependencies: [],
      registryDependencies: b.registryDependencies.filter((d) => uiNames.includes(d)).sort(cmp).map(dep),
      files: b.files.filter((f) => /\.(tsx|ts|json)$/.test(f)).map((f) => {
        const rest = f.replace(`registry/blocks/${b.name}/`, "")
        if (rest === "page.tsx") return { path: f, type: "registry:page", target: `app/${b.name}/page.tsx` }
        if (rest.startsWith("components/")) return { path: f, type: "registry:component", target: rest }
        // Files next to page.tsx (e.g. dashboard-01/data.json imported as "./data.json") stay next to the page.
        return { path: f, type: "registry:file", target: `app/${b.name}/${rest}` }
      }),
    })
  }
  return { $schema: "https://ui.shadcn.com/schema/registry.json", name: "shadcn-reference", homepage: "about:blank", items }
}

export function genRegistry(m: Manifest, uiNames: string[]): void {
  const libFiles = [...listFiles(fromRoot("hooks")), ...listFiles(fromRoot("lib"))].map(rel).filter((f) => /\.tsx?$/.test(f))
  const localName = (spec: string) => spec.match(/^@\/(?:components\/ui|hooks|lib)\/([\w-]+)$/)?.[1] ?? null
  const uiImports: Record<string, string[]> = {}
  for (const f of [...uiNames.map((n) => `components/ui/${n}.tsx`), ...libFiles]) {
    uiImports[f] = [...new Set(importSpecifiers(readText(fromRoot(f))).map(localName).filter((x): x is string => !!x))]
  }
  const fileDeps: Record<string, string[]> = {}
  for (const f of Object.keys(uiImports)) fileDeps[f] = scanPackages([fromRoot(f)]).filter((p) => p !== "react" && p !== "react-dom")
  writeText(fromRoot("registry.json"), JSON.stringify(buildRegistryJson(m, uiNames, uiImports, libFiles, fileDeps), null, 2))
  execFileSync("npx", ["shadcn", "build"], { cwd: repoRoot(), stdio: "inherit", shell: process.platform === "win32" })
}
```

`hooks/*` and `lib/*` (e.g. `use-mobile`, `use-highlighted-code`, `utils`, `highlighter`) are published as `registry:hook` / `registry:lib` items, and every ui/hook/lib item lists the local items it imports (`@/hooks/use-mobile` → `./use-mobile.json`, `@/lib/utils` → `./utils.json`). The spike (Step 1) confirms whether the CLI also needs `./utils.json` explicitly; it is included either way.

Add to the Step 2 test:

```ts
  it("adds hook/lib items and local hook deps", () => {
    const r2 = buildRegistryJson(manifest, ["sidebar"], { "components/ui/sidebar.tsx": ["use-mobile", "utils", "button"], "hooks/use-mobile.ts": [] }, ["hooks/use-mobile.ts", "lib/utils.ts"])
    expect(r2.items.find((i) => i.name === "use-mobile")!.type).toBe("registry:hook")
    expect(r2.items.find((i) => i.name === "utils")!.type).toBe("registry:lib")
    expect(r2.items.find((i) => i.name === "sidebar")!.registryDependencies).toEqual(["./button.json", "./use-mobile.json", "./utils.json"])
  })
```

- [ ] **Step 4: Enable step 12 in `index.ts`**

Add `import { genRegistry } from "./gen-registry"` to the imports of `index.ts`, then replace the comment `// 12. local registry: enabled in Task 16` with:

```ts
  // 12. local registry
  genRegistry(manifestDraft, uiInstalled)
```

where `manifestDraft` is the manifest object built before hashing (move the `manifest` construction above this step and fill `hashes` afterwards; also add `public/r/**` and `registry.json` to the hashed `generated` list).

- [ ] **Step 5: Run tests and an offline install**

Run: `npx vitest run scripts/sync/__tests__/gen-registry.test.ts`
Expected: PASS.

Run the Step 1 offline install command against `public/r/dialog.json` and `public/r/login-01.json` in a fresh starter copy.
Expected: files installed, starter `npm run build` exits 0.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat(sync): local offline shadcn registry

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 17: Verify suite

**Files:**
- Create: `scripts/verify/index.ts`, `scripts/verify/consistency.ts`, `scripts/verify/radix-gate.ts`, `scripts/verify/starters.ts`, `scripts/verify/console-allowlist.json`, `scripts/verify/e2e/render.spec.ts`, `scripts/verify/e2e/overlay.spec.ts`, `playwright.config.ts`
- Test: `scripts/verify/__tests__/radix-gate.test.ts`, `scripts/verify/__tests__/consistency.test.ts`

**Interfaces:**
- Produces:
  - `radixGate(files: { path: string; text: string }[]): { failures: GateHit[]; warnings: GateHit[] }` with `type GateHit = { path: string; line: number; match: string }`
  - `checkGuide(md: string, tier: "full" | "short", apiProps: Set<string>): string[]` — returns problems.
  - `REQUIRED_SECTIONS = { full: [8 titles], short: ["When to use", "Styling & customization", "Pitfalls", "Offline integration checklist"] }`
  - CLI `npm run verify -- [--no-browser] [--screenshots] [--skip-starters]`

Full-form section titles (exact `## N. Title` headings):
`1. When to use`, `2. Anatomy`, `3. Patterns`, `4. Styling & customization`, `5. Extending`, `6. Accessibility`, `7. Pitfalls`, `8. Offline integration checklist`. Short form uses the same titles with their original numbers (`1.`, `4.`, `7.`, `8.`).

- [ ] **Step 1: Write failing tests**

`radix-gate.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import { radixGate } from "../radix-gate"

describe("radixGate", () => {
  it("fails authored code with Radix patterns", () => {
    const { failures } = radixGate([{ path: "reference/components/x/snippets/a.tsx", text: `import * as D from "@radix-ui/react-dialog"\n<Button asChild>\n<IconPlaceholder lucide="X" />` }])
    expect(failures.map((h) => h.match)).toEqual(["@radix-ui/", "asChild", "IconPlaceholder"])
  })
  it("ignores asChild inside strings and attribute values", () => {
    const { failures, warnings } = radixGate([{ path: "app/page.tsx", text: `<Item title="asChild" />\nconst t = "Rename asChild to render"` }])
    expect(failures).toEqual([])
    expect(warnings).toEqual([])
  })
  it("only warns for generated upstream code, except imports and IconPlaceholder", () => {
    const { failures, warnings } = radixGate([{ path: "registry/examples/x.tsx", text: `<Slot asChild>\nimport { X } from "@radix-ui/react-slot"` }])
    expect(warnings.map((h) => h.match)).toEqual(["asChild"])
    expect(failures.map((h) => h.match)).toEqual(["@radix-ui/"])
  })
  it("scans only code fences in markdown and skips lines marked with ❌", () => {
    const md = "Never use `asChild` here.\n\n```tsx\n<DialogTrigger asChild> // ❌\n<DialogTrigger render={<Button />}>\n```\n\n```tsx\n<PopoverTrigger asChild>\n```"
    const { failures } = radixGate([{ path: "reference/components/dialog/AI-GUIDE.md", text: md }])
    expect(failures).toEqual([{ path: "reference/components/dialog/AI-GUIDE.md", line: 9, match: "asChild" }])
  })
  it("allows designated files entirely", () => {
    for (const path of ["reference/guides/radix-habits-to-avoid.guide.md", "reference/target-project-snippet.md", "reference/components/x/docs.official.md", ".claude/skills/shadcn/rules/base-vs-radix.md"]) {
      expect(radixGate([{ path, text: "```tsx\n<X asChild>\n```" }]).failures).toEqual([])
    }
  })
})
```

`consistency.test.ts`:

```ts
import { describe, expect, it } from "vitest"
import { checkGuide } from "../consistency"

const full = ["1. When to use", "2. Anatomy", "3. Patterns", "4. Styling & customization", "5. Extending", "6. Accessibility", "7. Pitfalls", "8. Offline integration checklist"].map((t) => `## ${t}\n\ntext\n`).join("\n")

describe("checkGuide", () => {
  it("passes a complete full guide", () => {
    expect(checkGuide(full, "full", new Set())).toEqual([])
  })
  it("reports missing sections", () => {
    expect(checkGuide("## 1. When to use\n", "short", new Set())).toEqual(["missing section: 4. Styling & customization", "missing section: 7. Pitfalls", "missing section: 8. Offline integration checklist"])
  })
  it("reports props not in api.md", () => {
    const md = full + "\nUse `variant=\"outline\"` and `sizee=\"sm\"`."
    expect(checkGuide(md, "full", new Set(["variant", "size"]))).toEqual(["unknown prop: sizee"])
  })
})
```

- [ ] **Step 2: Run, expect FAIL**

Run: `npx vitest run scripts/verify`

- [ ] **Step 3: Implement `radix-gate.ts`**

```ts
export type GateHit = { path: string; line: number; match: string }

const IMPORT = /(?:\bfrom\s*|\bimport\s*\(\s*|\bimport\s+)["']@radix-ui\//
const AS_CHILD_ATTR = /<[A-Za-z][\w.]*(?:\s[^<>]*?)?\sasChild(?=[\s=/>])/
const ICON = /\bIconPlaceholder\b/
const ALLOWED = [
  /^reference\/guides\/radix-habits-to-avoid\.guide\.md$/,
  /^reference\/target-project-snippet\.md$/,
  /^reference\/official-skills\//,
  /^\.claude\/skills\//,
  /^reference\/changelog\//,
  /\.official\.md$/,
]
const GENERATED = [/^registry\//, /^components\/ui\//]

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
    }
  }
  return { failures, warnings }
}
```

Rules: authored code must be clean; generated upstream code only fails on things that cannot work (`@radix-ui/*` imports, leftover `IconPlaceholder`) — Radix-looking `asChild` in upstream text is listed as a warning in the verify output for review. Authored Markdown may discuss `asChild` in prose; inside code fences a bad example must carry `❌` on the same line.

- [ ] **Step 4: Implement `consistency.ts`**

```ts
import fs from "node:fs"
import { fromRoot, readText, listFiles, rel } from "../lib/paths"
import { itemKey, type Manifest } from "../sync/types"

export const REQUIRED_SECTIONS = {
  full: ["1. When to use", "2. Anatomy", "3. Patterns", "4. Styling & customization", "5. Extending", "6. Accessibility", "7. Pitfalls", "8. Offline integration checklist"],
  short: ["1. When to use", "4. Styling & customization", "7. Pitfalls", "8. Offline integration checklist"],
}

export function checkGuide(md: string, tier: "full" | "short", apiProps: Set<string>): string[] {
  const problems: string[] = []
  const headings = new Set([...md.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim()))
  for (const s of REQUIRED_SECTIONS[tier]) if (!headings.has(s)) problems.push(`missing section: ${s}`)
  if (apiProps.size) {
    for (const m of md.matchAll(/`(\w+)=/g)) if (!apiProps.has(m[1])) problems.push(`unknown prop: ${m[1]}`)
  }
  return problems
}

export function apiPropsOf(apiMd: string): Set<string> {
  return new Set([...apiMd.matchAll(/`([a-zA-Z]\w*)`/g)].map((m) => m[1]))
}

export function runConsistency(): string[] {
  const problems: string[] = []
  const m: Manifest = JSON.parse(readText(fromRoot("reference/manifest.json")))
  const cats: Record<string, { tier: "full" | "short" | "generated" }> = fs.existsSync(fromRoot("reference/categories.json")) ? JSON.parse(readText(fromRoot("reference/categories.json"))) : {}
  for (const it of m.items) {
    const dir = it.kind === "ai-element" ? `reference/ai-elements/${it.name}` : `reference/components/${it.name}`
    for (const p of [it.docPath, `${dir}/api.md`, `${dir}/deps.md`, ...it.demos.filter((d) => d.path).map((d) => d.path)]) {
      if (p && !fs.existsSync(fromRoot(p))) problems.push(`${it.name}: missing file ${p}`)
    }
    const tier = cats[itemKey(it)]?.tier
    const guide = fromRoot(dir, "AI-GUIDE.md")
    if (tier === "full" || tier === "short") {
      if (!fs.existsSync(guide)) problems.push(`${it.name}: missing AI-GUIDE.md (tier ${tier})`)
      else for (const p of checkGuide(readText(guide), tier, apiPropsOf(readText(fromRoot(dir, "api.md"))))) problems.push(`${it.name}: ${p}`)
    }
    if (it.kind !== "ui-only" && !tier && Object.keys(cats).length) problems.push(`${itemKey(it)}: not in categories.json`)
  }
  const index = readText(fromRoot("reference/INDEX.md"))
  for (const it of m.items) if (!index.includes(`[${it.name}]`)) problems.push(`INDEX.md missing ${it.name}`)
  for (const f of Object.keys(m.hashes)) if (!fs.existsSync(fromRoot(f))) problems.push(`manifest lists missing file ${f}`)
  // Only files we author or generate ourselves; upstream text (*.official.md, changelog, skills) cites paths of other projects.
  const ours = (f: string) => !/\.official\.md$/.test(f) && !/[\\/](changelog|official-skills)[\\/]/.test(f) && !/SYNC-REPORT\.md$/.test(f)
  for (const md of listFiles(fromRoot("reference"), (f) => f.endsWith(".md") && ours(f))) {
    for (const l of readText(md).matchAll(/`((?:registry|components|reference|hooks|lib|templates)\/[^`*<>]+\.(?:tsx|ts|md|json))`/g)) {
      if (!fs.existsSync(fromRoot(l[1]))) problems.push(`${rel(md)}: referenced path not found ${l[1]}`)
    }
  }
  return problems
}
```

- [ ] **Step 5: Playwright config and specs**

`playwright.config.ts`:

```ts
import { defineConfig } from "@playwright/test"

export default defineConfig({
  testDir: "scripts/verify/e2e",
  timeout: 60_000,
  workers: 4,
  use: { baseURL: "http://localhost:3210" },
  webServer: { command: "npx next start -p 3210", url: "http://localhost:3210", reuseExistingServer: false, timeout: 120_000 },
})
```

`scripts/verify/e2e/render.spec.ts`:

```ts
import { test, expect } from "@playwright/test"
import fs from "node:fs"

const routes = JSON.parse(fs.readFileSync("app/_generated/routes.json", "utf8"))
const allow: { pattern: string; reason: string }[] = JSON.parse(fs.readFileSync("scripts/verify/console-allowlist.json", "utf8"))
const urls = [
  "/",
  ...routes.components.map((n: string) => `/components/${n}`),
  ...routes.aiElements.map((n: string) => `/ai-elements/${n}`),
  ...routes.blocks.map((n: string) => `/blocks/${n}`),
  ...routes.charts.map((n: string) => `/charts/${n}`),
  ...routes.guides.map((g: string) => `/guides/${g}`),
]

for (const url of urls) {
  test(`renders ${url}`, async ({ page }) => {
    const errors: string[] = []
    page.on("console", (m) => { if (m.type() === "error" && !allow.some((a) => m.text().includes(a.pattern))) errors.push(m.text()) })
    page.on("pageerror", (e) => errors.push(e.message))
    const res = await page.goto(url, { waitUntil: "networkidle" })
    expect(res?.status()).toBe(200)
    await expect(page.locator("[data-demo-loading]")).toHaveCount(0, { timeout: 30_000 })
    await expect(page.locator("[data-demo-error]")).toHaveCount(0)
    for (const demo of await page.locator("[data-demo]").all()) {
      expect(await demo.evaluate((el) => el.childElementCount > 0 || (el.textContent ?? "").trim().length > 0)).toBe(true)
    }
    if (process.env.VERIFY_SCREENSHOTS) await page.screenshot({ path: `.verify/${url.replace(/\W+/g, "_") || "home"}.png`, fullPage: true })
    expect(errors).toEqual([])
  })
}
```

`scripts/verify/e2e/overlay.spec.ts`:

```ts
import { test, expect } from "@playwright/test"
import fs from "node:fs"

const OVERLAYS: { route: string; trigger: string }[] = [
  { route: "/components/dialog", trigger: "button" },
  { route: "/components/alert-dialog", trigger: "button" },
  { route: "/components/sheet", trigger: "button" },
  { route: "/components/drawer", trigger: "button" },
  { route: "/components/popover", trigger: "button" },
  { route: "/components/hover-card", trigger: "a, button" },
  { route: "/components/tooltip", trigger: "button" },
  { route: "/components/dropdown-menu", trigger: "button" },
  { route: "/components/context-menu", trigger: "[data-slot=context-menu-trigger]" },
  { route: "/components/menubar", trigger: "[data-slot=menubar-trigger]" },
  { route: "/components/select", trigger: "[data-slot=select-trigger]" },
  { route: "/components/combobox", trigger: "input, button" },
  { route: "/components/command", trigger: "button" },
]

const known = new Set<string>(JSON.parse(fs.readFileSync("app/_generated/routes.json", "utf8")).components.map((n: string) => `/components/${n}`))

for (const o of OVERLAYS.filter((x) => known.has(x.route))) {
  test(`overlay opens and closes: ${o.route}`, async ({ page }) => {
    await page.goto(o.route)
    await expect(page.locator("[data-demo-loading]")).toHaveCount(0, { timeout: 30_000 })
    const demo = page.locator("[data-demo]").first()
    const trigger = demo.locator(o.trigger).first()
    // Portal-rendered overlay content only: never inside a demo container (inline Command lists)
    // and never in-page slots such as tabs-content.
    const popup = page.locator([
      "[role=dialog]", "[role=alertdialog]", "[role=menu]", "[role=listbox]", "[role=tooltip]",
      "[data-slot=popover-content]", "[data-slot=hover-card-content]", "[data-slot=tooltip-content]",
      "[data-slot=drawer-content]", "[data-slot=sheet-content]", "[data-slot=select-content]",
      "[data-slot=dropdown-menu-content]", "[data-slot=context-menu-content]", "[data-slot=menubar-content]",
      "[data-slot=combobox-content]",
    ].map((sel) => `${sel}:not([data-demo] *)`).join(", ")).first()
    await expect(popup).toBeHidden()
    if (o.route.endsWith("context-menu")) await trigger.click({ button: "right" })
    else if (o.route.endsWith("hover-card") || o.route.endsWith("tooltip")) await trigger.hover()
    else await trigger.click()
    await expect(popup).toBeVisible()
    await page.keyboard.press("Escape")
    await expect(popup).toBeHidden()
  })
}
```

Executor note: for `command`, the primary demo may render inline (no trigger); if the first demo has no overlay, target the `command-dialog` demo section by locating `[data-demo$="command-dialog.tsx"]`. Adjust triggers per actual demo markup; keep every listed component covered.

`scripts/verify/console-allowlist.json`:

```json
[]
```

Entries are added only with a reason, e.g. `{ "pattern": "…", "reason": "upstream demo logs X intentionally" }`.

- [ ] **Step 6: Starters check `starters.ts`**

```ts
import { execFileSync } from "node:child_process"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { fromRoot } from "../lib/paths"

const sh = (cmd: string, args: string[], cwd: string) => execFileSync(cmd, args, { cwd, stdio: "inherit", shell: process.platform === "win32" })

export function runStarters(): void {
  for (const s of ["starter-next", "starter-vite"]) {
    const dir = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "starter-")), s)
    fs.cpSync(fromRoot("templates", s), dir, { recursive: true })
    sh("npm", ["install"], dir)
    if (fs.existsSync(fromRoot("public/r/dialog.json"))) sh("npx", ["shadcn", "add", fromRoot("public/r/dialog.json"), "-y"], dir)
    sh("npm", ["run", "build"], dir)
  }
}
```

- [ ] **Step 7: Orchestrator `scripts/verify/index.ts`**

```ts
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
if (!flag("skip-starters")) step("starters", runStarters)
console.log("\nverify: all steps passed")
```

- [ ] **Step 8: Run unit tests, then verify on the subset**

Run: `npx vitest run scripts/verify`
Expected: PASS.

Run: `npx playwright install chromium && npm run verify -- --skip-starters`
Expected: all steps pass on the subset. Overlay cases for components outside the subset are skipped automatically (route not in `routes.json`); full overlay coverage is gated in Task 19 Step 3.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(verify): consistency, radix gate, playwright, starters

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 18: P1 exit gate — representative subset

- [ ] **Step 1: Sync the representative subset (spec §11 P1)**

```bash
npm run sync -- --only button,dialog,ai-elements/chat,item,chart,accordion,login-03,chart-bar-default,forms
```

This covers: simple component (button), overlay (dialog), AI Element (chat), IconPlaceholder showcase (`item-example`), chart component + one chart (`chart-bar-default`), RTL demo (`accordion-rtl`), one block (`login-03`), and form demos (`forms`).

- [ ] **Step 2: Verify**

Run: `npm run verify -- --skip-starters`
Expected: pass (overlay spec runs only the dialog case, the others are skipped as their routes are not in the subset).

- [ ] **Step 3: base-rhea check**

Open `/ai-elements/chat` and two more AI Element pages from the subset in `npm run start`; confirm layout is coherent (no overlapping, readable). If a demo is broken only because of style tokens, add an override and a report note.

- [ ] **Step 4: RTL check**

Open `/components/accordion`, find the RTL demo, confirm text is right-aligned and chevrons mirror. If not, implement the spec fallback: generate `components/ui-rtl/` via a temp `shadcn init --rtl` project and map `ui-rtl` imports there (extend `rewriteImports` with a test).

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: P1 exit gate passed on representative subset

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase P2 — Full official import

### Task 19: Full sync and failure triage

- [ ] **Step 1: Full sync**

```bash
npm run sync
```

Expected: exit 0; ~87 doc items + ui-only items; ~600 examples, 69 showcase, ~30 blocks, 70 charts.

- [ ] **Step 2: Triage loop** — repeat until `npm run verify -- --skip-starters` passes:

| Failure | Fix |
|---|---|
| `tsc` error in a chart using Radix `Select` (`onValueChange` signature, `SelectValue placeholder`) | Write an override under `scripts/sync/overrides/registry/charts/<file>` using the Base UI select API from `reference/components/select/api.md`; header hash via `npm run sync -- --upstream-dir <clone> --print-hash registry/charts/<file>` |
| `tsc` error from a missing package | Re-run sync (installs it); if it is a type-only package, `npm install --save-exact -D <pkg>` |
| Unresolved site-internal import | Extend `resolveSupport` roots (with a fixture test) or accept and report; the page shows "Not imported" and the render test must allow it: add the demo path to a `scripts/verify/known-unrenderable.json` list with reason, and make `render.spec.ts` skip `[data-demo-error]` entries listed there |
| Runtime error in a demo | Check whether it needs a provider (add to `DemoPreview` wrapper) or browser-only API; otherwise override or list in `known-unrenderable.json` |
| Console error | Fix root cause; allowlist only upstream-intended logs, with reason |
| Radix gate hit in generated code | Upstream bug or missed rewrite: add rewrite rule + test, or override |
| Unconverted MDX in many files | Add converter rule + test |

`known-unrenderable.json` format: `[{ "path": "registry/examples/x.tsx", "reason": "requires backend" }]`. In `render.spec.ts`, replace `await expect(page.locator("[data-demo-error]")).toHaveCount(0)` with a check that every `[data-demo-error]` attribute value is in the list.

- [ ] **Step 3: Overlay spec**

Run: `npx playwright test overlay.spec.ts`
Expected: all 13 pass (adjust triggers per executor note in Task 17).

- [ ] **Step 4: Report has no unexplained items**

Read `reference/SYNC-REPORT.md`: every unresolved import, unconverted MDX, stale override, and ui mismatch is either fixed or has a reason in `known-unrenderable.json`, `scripts/sync/overrides/`, or a note added to `scripts/sync/config.ts` comments.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "feat: full official Base UI import

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase P3 — Authored layer

### Task 20: Categories, tiers, TASKS.md

**Files:**
- Create: `reference/categories.json`, `reference/TASKS.md`

- [ ] **Step 1: Write `categories.json`** — every doc item (components + AI Elements) with `category` and `tier`:

Categories: `Form`, `Selection`, `Overlay`, `Navigation & layout`, `Data display`, `Feedback`, `Actions`, `AI`.

Tier `full` (20): field, dialog, sheet, drawer, combobox, select, command, data-table, sidebar, date-picker, calendar, dropdown-menu, tabs, toast, chart, chat, message (AI Element), prompt-input, tool, message-scroller.
Tier `generated` (7): aspect-ratio, separator, skeleton, kbd, spinner, direction, label.
Tier `short`: all others.

Format:

```json
{
  "accordion": { "category": "Navigation & layout", "tier": "short" },
  "dialog": { "category": "Overlay", "tier": "full" }
}
```

Keys are `itemKey` values (Task 4): AI Elements are keyed `ai-elements/<name>` (e.g. `"ai-elements/message"`), components by bare name. `consistency.ts`, `app/page.tsx`, and `data.ts` already look categories up by `itemKey`.

- [ ] **Step 2: Write `TASKS.md`** — at least these tasks, each with 2–6 file paths (guides first, then demos/blocks):

Login page · Signup page · App shell with sidebar · Dashboard with charts and table · Settings form with validation (react-hook-form + zod) · Form with TanStack Form · Data table with sorting/filtering/pagination · Confirm destructive action · Side panel editor · Command palette · Searchable select · Date range picker · Toast notifications · Empty states · Dark mode toggle · Theming / brand colors · RTL layout · Chat UI with streaming · Tool-call / agent trace UI · Start a new project offline (Next.js) · Start a new project offline (Vite) · Add a component offline to an existing project.

Example row format:

```markdown
## Settings form with validation
- `reference/guides/forms/react-hook-form.official.md`
- `reference/components/field/AI-GUIDE.md`
- `reference/components/field/examples.md`
- `registry/examples/<a real form-rhf-* demo path from reference/guides/forms/react-hook-form.official.md>`
```

(Every path is wrapped in backticks so the consistency path check sees it. Replace the angle-bracket line with an actual path when writing the file; the check rejects paths that do not exist.)

Every listed path must exist (consistency check enforces it).

- [ ] **Step 3: Verify and commit**

Run: `npm run sync -- --upstream-dir <kept clone> --skip-install && npx tsx -e "import('./scripts/verify/consistency.ts').then(m=>{const p=m.runConsistency();console.log(p.filter(x=>!x.includes('missing AI-GUIDE')).join('\n')||'OK')})"`
Expected: `OK` (missing guides are expected until Tasks 21–22).

```bash
git add reference/categories.json reference/TASKS.md scripts app
git commit -m "docs: item categories, guide tiers, task lookup

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 21: Benchmark guides (main agent)

**Files:**
- Create: `reference/components/dialog/AI-GUIDE.md` + `snippets/*.tsx`, `reference/components/field/AI-GUIDE.md` + `snippets/*.tsx`

These two set the quality bar every batch copies.

- [ ] **Step 1: Read inputs** — for dialog: `docs.official.md`, `api.md`, `examples.md`, `components/ui/dialog.tsx`, `.claude/skills/shadcn/rules/composition.md`, `rules/base-vs-radix.md`, `node_modules/@base-ui/react/dialog` types.

- [ ] **Step 2: Write `AI-GUIDE.md`** with this exact skeleton:

```markdown
---
component: dialog
category: Overlay
primitive: "@base-ui/react/dialog"
related: [alert-dialog, sheet, drawer, popover]
authored: true
---

# Dialog — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.

## 1. When to use
## 2. Anatomy
## 3. Patterns
## 4. Styling & customization
## 5. Extending
## 6. Accessibility
## 7. Pitfalls
## 8. Offline integration checklist
```

Content rules: each Patterns/Styling/Extending subsection names its snippet file (`snippets/<name>.tsx`); every prop in backticks with `=` exists in `api.md`; Pitfalls are concrete "symptom → cause → fix" bullets; Next.js-specific notes include the Vite equivalent; no restating rules already in the vendored skill — link `../../../.claude/skills/shadcn/rules/<file>.md` instead.

- [ ] **Step 3: Write snippets** — each a self-contained client component with a named export, e.g. `reference/components/dialog/snippets/controlled-dialog.tsx`:

```tsx
"use client"

import * as React from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

export function ControlledDialog() {
  const [open, setOpen] = React.useState(false)
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>Open</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename project</DialogTitle>
          <DialogDescription>Controlled via React state.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button onClick={() => setOpen(false)}>Save</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
```

(Executor: confirm every imported name exists in `components/ui/dialog.tsx`; adjust to the actual exports.)

Minimum snippets — dialog: controlled, form-in-dialog (with `field`), nested/scrollable content, custom close, domain wrapper (`ConfirmDialog`). field: basic field, validation with react-hook-form + zod, TanStack Form, field group with description/error, custom input wrapper.

- [ ] **Step 4: Sync (to add snippets to the demo map), verify, stamp**

```bash
npm run sync -- --upstream-dir <kept clone> --skip-install
npm run verify -- --skip-starters
npm run guide:stamp -- dialog
npm run guide:stamp -- field
```

Expected: verify passes; Guide patterns tab renders all snippets.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "docs: benchmark AI guides for dialog and field

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

### Task 22: Guide batches (subagents)

Each batch is one subagent task. Brief per batch: "Write AI-GUIDE.md (+ snippets for full/short tiers) for <items>, following `reference/components/dialog/AI-GUIDE.md` and `reference/components/field/AI-GUIDE.md` as the quality bar, the tier in `reference/categories.json`, the section rules in Task 21 Step 2, and spec §6. Only create files under `reference/components/<item>/` or `reference/ai-elements/<item>/` (AI-GUIDE.md, snippets/). Do NOT run `npm run sync`, `npm run verify`, `npm run build`, or `guide:stamp` — other batches run in parallel in the same working tree. You may run `npx tsc --noEmit` (read-only) to typecheck your snippets. Do not edit generated files."

Shared-state commands are run by the main agent only, sequentially, after each batch returns: `npm run sync -- --upstream-dir <clone> --skip-install` (adds snippets to the demo map), `npm run verify -- --skip-starters`, then `npm run guide:stamp -- <item key>` per item (`ai-elements/<name>` for AI Elements).

Batches (generated-tier items get no guide):

- [ ] **B1 Overlay:** alert-dialog, sheet, drawer, popover, hover-card, tooltip, context-menu, dropdown-menu, menubar
- [ ] **B2 Form:** input, input-group, input-otp, textarea, checkbox, radio-group, switch, slider
- [ ] **B3 Selection:** select, native-select, combobox, command, toggle, toggle-group, calendar, date-picker
- [ ] **B4 Navigation & layout:** sidebar, navigation-menu, breadcrumb, pagination, tabs, accordion, collapsible, resizable, scroll-area
- [ ] **B5 Data display:** card, item, avatar, badge, table, data-table, chart, carousel, empty, typography
- [ ] **B6 Feedback & actions:** alert, toast, progress, button, button-group, attachment, bubble, code-block
- [ ] **B7 AI components + AI Elements I:** marker, message (component), message-scroller, questionnaire, trace, chat, message (AI Element), prompt-input, suggestion, model-selector
- [ ] **B8 AI Elements II:** tool, reasoning, chain-of-thought, plan, task, queue, subagent, confirmation
- [ ] **B9 AI Elements III:** checkpoint, context, file-tree, inline-citation, sources, stack-trace, terminal, test-results

Run at most 4 batches concurrently. Main agent review per batch (spec §6.4): run full `npm run verify -- --skip-starters`; read 2 guides per batch end to end; check Pitfalls are concrete, snippets match the guide text, no contradictions with `docs.official.md` or the official skill rules. Return failing guides to the writer with specific failures. After each batch passes: commit `docs: AI guides batch Bn`, and report progress to the user in one short message (batch, item count, any notable findings).

### Task 23: Cross-cutting guides, hook guides, tokens guide

**Files:**
- Create: `reference/guides/offline-integration.guide.md`, `reference/guides/choosing-components.guide.md`, `reference/guides/radix-habits-to-avoid.guide.md`, `reference/guides/icons.guide.md`, `reference/hooks/use-mobile.guide.md`, `reference/hooks/use-highlighted-code.guide.md`, `reference/theming/tokens.guide.md`, `reference/guides/forms.guide.md` (only content beyond official), `reference/target-project-snippet.md`

- [ ] **Step 1: `offline-integration.guide.md`** — sections: Where the reference lives (`../shadcn-reference`, `<REF_ROOT>`, `.claude/settings.json` `additionalDirectories` example below); Start a new project (copy starter → `npm install` from mirror); Add an item (local registry command, manual fallback via `deps.md`); Required setup (`components.json`, tokens from `reference/theming/tokens.md`, providers: ThemeProvider, TooltipProvider); What replaces each online command (table from spec §6.3); Versions (`reference/VERSIONS.md`, target `package.json` wins); Install the shadcn skill into the target (`cp -r <REF_ROOT>/.claude/skills/shadcn .claude/skills/`).

```json
{
  "permissions": { "additionalDirectories": ["../shadcn-reference"] }
}
```

(Executor: while still on a connected machine, confirm the current Claude Code settings key for extra working directories in the official Claude Code settings docs, and write the verified key and file location into this guide. The block above is the expected shape.)

- [ ] **Step 2: `target-project-snippet.md`** — paste-ready block for the target project's `AGENTS.md`/`CLAUDE.md`, containing: `<REF_ROOT>` placeholder line; the five rules of spec §6.5 verbatim; the offline overrides of §6.3; "Base UI only — no `asChild`, no `@radix-ui/*`"; pointer to `<REF_ROOT>/reference/TASKS.md` and `INDEX.md`.

- [ ] **Step 3: `radix-habits-to-avoid.guide.md`** — table `| Radix habit (X) | Base UI (Y) | Source |`, every row citing `.claude/skills/shadcn/rules/base-vs-radix.md` or `reference/official-skills/migrate-radix-to-base/<file>.md`; extra rows only if verified by a snippet that compiles.

- [ ] **Step 4: Remaining guides** — `choosing-components` (decision tables: Dialog/AlertDialog/Sheet/Drawer/Popover; Select/NativeSelect/Combobox/Command; Toast/Alert/Empty; Tabs/Accordion/Collapsible); `icons` (lucide named imports, `data-icon="inline-start|inline-end"`, sizing via `[&_svg]` rules in ui files, switching `iconLibrary`); hook guides (what, signature, SSR caveat, Vite equivalent); `tokens.guide.md` (how to rebrand via CSS variables, OKLCH, chart/sidebar token groups, dark mode pairing).

- [ ] **Step 5: Verify and commit**

Run: `npm run verify -- --skip-starters --no-browser`
Expected: pass (radix gate allows only the X column file).

```bash
git add reference
git commit -m "docs: cross-cutting, hook, token guides and target-project snippet

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

---

## Phase P4 — Finish

### Task 24: Root docs, final verification, Q&A test, SOP dry run

**Files:**
- Create/Modify: `AGENTS.md`, `README.md`, `UPDATE-SOP.md`, `CHANGELOG.md`, `scripts/verify/qa.md`

- [ ] **Step 1: Write root docs**

`AGENTS.md` (keep the existing `<!-- BEGIN:nextjs-agent-rules -->…<!-- END:nextjs-agent-rules -->` block unchanged at the end). Sections, English:
1. What this repo is (offline shadcn/ui Base UI reference + local registry + starters; release from `reference/manifest.json`).
2. How to find things: `reference/TASKS.md` → `reference/INDEX.md` → item folder files; token budget hint (`INDEX.md` token column).
3. Rules: Base UI only (no `asChild`, `@radix-ui/*`, Radix-only props) → `reference/guides/radix-habits-to-avoid.guide.md`; generated vs authored paths (spec §4 ownership list); never hand-edit generated paths.
4. Offline overrides for the vendored skill (spec §6.3 table).
5. Using this reference from another project → `reference/guides/offline-integration.guide.md`, `reference/target-project-snippet.md`.
6. Trigger phrases: "更新 shadcn 參考專案", "update the shadcn reference", "sync shadcn" → follow `UPDATE-SOP.md` exactly.
7. Verification commands.

`README.md` (繁體中文): 用途、目錄、啟動 (`npm install`, `npm run dev`)、如何在其他專案使用（指向 offline guide）、如何更新（說「更新 shadcn 參考專案」或照 `UPDATE-SOP.md`）、搬移/離線攜帶方式、授權（MIT, `reference/LICENSE-shadcn.md`）。

`UPDATE-SOP.md` (繁中說明 + English commands): spec §9 steps 1–7 verbatim in order, plus: recovery (`git checkout -- registry reference components/ui public/r registry.json .claude/skills app/_generated`), upstream restructuring (edit `scripts/sync/config.ts`, re-run), stale overrides handling, §5.1 exceptions, transfer via `git bundle create shadcn-reference.bundle --all`.

`CHANGELOG.md`:

```markdown
# Changelog

## <release from manifest>
- Initial reference: upstream `<commit>`, shadcn CLI <version>.
- Local registry: <enabled | manual copy only (spike result)>.
```

- [ ] **Step 2: `scripts/verify/qa.md`** — 8 questions with expected key points:
1. How do I update this project? → `UPDATE-SOP.md`, `npm run sync`, report review, verify, release tag, commit, transfer.
2. 如何在離線專案中搭配表單使用 Dialog？ → dialog + field guides, snippet path, local registry install command.
3. How do I start a new Vite project offline? → `templates/starter-vite`, `npm install` via mirror, add items from `public/r`.
4. Which component for a searchable list of 500 options? → combobox vs select vs command guidance.
5. The target project's Button is customized; how do I add a new variant safely? → don't overwrite; diff; edit cva in place; snippet rules.
6. I wrote `<DialogTrigger asChild>`; what's wrong? → Base UI uses `render`; radix habits guide.
7. Which packages do I need for the chart component? → `reference/components/chart/deps.md`.
8. 這份參考是哪一版？ → `reference/manifest.json` release + commit.

- [ ] **Step 3: Full verification**

Run: `npm run verify`
Expected: all steps pass, including starters.

- [ ] **Step 4: SOP dry run (idempotency)**

```bash
npm run sync -- --commit <manifest upstream.commit>
git status --porcelain
```

Expected: empty, or only `package-lock.json` / `components/ui/*` listed as ui drift in the report (spec §5.1). Fix any other diff.

- [ ] **Step 5: Context-free Q&A test**

Dispatch one fresh subagent with only: "You are working in <repo path>. Read whatever you need in this repo to answer these questions" + the 8 questions (without expected points). Compare answers to `qa.md`. For each wrong or incomplete answer, fix the doc that should have led there (usually `AGENTS.md`, `TASKS.md`, or a guide), and re-run that question with a new subagent.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "docs: AGENTS, README, UPDATE-SOP, CHANGELOG; final verification

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

- [ ] **Step 7: Report to the user** — release tag, counts (items, demos, guides by tier, charts, blocks), local registry status, known-unrenderable count with reasons, and the transfer command.
