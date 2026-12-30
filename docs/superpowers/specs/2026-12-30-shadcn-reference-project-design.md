# shadcn/ui Reference Project — Design Spec

- Date: 2026-12-30
- Status: Draft rev 3 (two self-review passes), awaiting user review
- Baseline: shadcn CLI 4.24.1, Next.js 16.5.3, style `base-nova` (Base UI primitives), upstream `shadcn-ui/ui` `main` as probed on 2026-12-30

## 1. Purpose

Build a self-contained, portable reference project that captures **everything officially available** about shadcn/ui (Base UI variant) plus clearly-labeled authored teaching material. Primary consumers are **other AI agents**, which read this repository's files to learn how to use, style, compose, and extend each component when integrating shadcn/ui into other projects. A browsable website exists to prove every example actually compiles and renders.

### Success criteria

1. Every upstream item in the source map (§3) is present in the repo, or is listed in `reference/SYNC-REPORT.md` with the reason it could not be imported. Nothing is dropped silently.
2. Every component page has an `AI-GUIDE.md` following the fixed template (§6), with compiled, rendered authored snippets.
3. `npm run verify` passes: typecheck, build, Playwright render + overlay smoke checks, consistency checks.
4. A fresh AI session with no prior context, reading only this repo, correctly answers "how do I update this project?" and "how do I use Dialog with a form?".
5. The project works after being copied to any location/machine with only Node, npm, and git. Nothing depends on agent memory, absolute paths, global tools, or env vars.
6. Re-running sync at the same upstream commit produces no diff in upstream-derived files (§5 explains the one exception, `components/ui`).

## 2. Decisions (agreed with user)

| Topic | Decision |
|---|---|
| Primitive library | **Base UI only** (no Radix, no React Aria). Rationale: Base UI is the official shadcn/ui default for new projects since 2026-07-02 (upstream `changelog/2026-07-base-ui-default.mdx`); consumers of this reference are new projects |
| Component style | **`base-nova` only** — one installed component set. Upstream demos written for other styles are rewritten to it (§5.2) |
| Language of authored content | **English** for `AGENTS.md`, AI guides, `*.guide.md`, spec/plan. **Traditional Chinese** for `README.md` and `UPDATE-SOP.md` prose (commands stay English) |
| Scope beyond components | All official content: AI Elements, blocks, chart gallery, theming/dark mode/presets/fonts/Tailwind v4/RTL, forms, helpers, `@shadcn/react`, utils, installation, CLI, registry, MCP, changelog. Framework/CLI/registry/changelog topics are docs only (no demos) |
| Community content | Not included as examples. Only official shadcn content and official docs of underlying libraries. Community registries may appear only as links |
| Underlying library docs (Base UI, Recharts, react-hook-form…) | Not mirrored. Linked, and key props extracted from the installed type definitions in `node_modules` |
| Authored snippets on website | Yes — rendered in a "Guide patterns" tab |
| Knowledge persistence | In-repo documents only. `AGENTS.md` is the single AI entry point; `CLAUDE.md` stays `@AGENTS.md` |
| Radix-era code | Never generated. `AGENTS.md` states the rule "Base UI only — do not produce Radix patterns (`asChild`, `@radix-ui/*` imports, Radix-only props)" and points to `radix-habits-to-avoid.guide.md` |
| Version control | Local git only, one commit per milestone/sync round; never push |

## 3. Upstream source map

Repository `https://github.com/shadcn-ui/ui` (MIT license; attribution kept in `reference/LICENSE-shadcn.md`). All paths below are under `apps/v4/`. Counts are from the 2026-12-30 probe and are informational — the requirement is "all of them".

### 3.1 Docs (`content/docs/`)

| Upstream | Count | Destination | Demos |
|---|---|---|---|
| `components/base/*.mdx` | 66 pages (incl. data-table, date-picker, typography, direction) | `reference/components/<name>/docs.official.md` | yes |
| `ai-elements/base/*.mdx` | 21 pages (chat, tool, reasoning, plan, …) | `reference/ai-elements/<name>/docs.official.md` | yes |
| `react/*.mdx` (`@shadcn/react`: message-scroller, questionnaire) | 2 | `reference/guides/react/` | yes |
| `utils/*.mdx` (scroll-fade, shimmer) | 2 | `reference/guides/utils/` | yes |
| `helpers/*.mdx` (ai-sdk, tanstack-ai) | 2 | `reference/guides/helpers/` | where present |
| `forms/*.mdx` (react-hook-form, tanstack-form, formisch, next) | 5 | `reference/guides/forms/` | yes |
| `dark-mode/*.mdx` | 6 | `reference/guides/dark-mode/` | docs only |
| `rtl/*.mdx` | 4 | `reference/guides/rtl/` | docs only |
| `installation/*.mdx` | 11 | `reference/guides/installation/` | docs only |
| `(root)/*.mdx` (theming, cli, components-json, tailwind-v4, mcp, skills, monorepo, react-19, typeset, …) | 19 | `reference/guides/core/` | docs only |
| `registry/*.mdx` | 15 | `reference/guides/registry/` | docs only |
| `changelog/*.mdx` | 58 | `reference/changelog/` | docs only |

`meta.json` files supply ordering and grouping; they drive `INDEX.md` ordering and website navigation.

### 3.2 Code

| Upstream | Count | Destination | Notes |
|---|---|---|---|
| `examples/base/*.tsx` | 597 section demos | `registry/examples/` | 47 are not referenced by any doc page; imported anyway and indexed as "unreferenced" |
| `registry/bases/base/examples/*-example.tsx` | 69 showcase files | `registry/showcase/` | |
| `registry/bases/base/blocks/*` | 30 blocks (dashboard, login, signup, sidebar, preview) | `registry/blocks/` | |
| `registry/new-york-v4/charts/*.tsx` | 70 charts | `registry/charts/` | **No Base UI variant exists upstream.** Imports rewritten to base components; the few using `select` need API adaptation and are listed in the report |
| Site-internal support files demos import (`components/language-selector`, `components/markdown`, `components/message-animated`, `lib/ai`, …) | Determined by transitive import scan at sync time | `registry/_support/` | Copied verbatim, imports rewritten; the scan follows imports recursively until only npm packages or rewritten paths remain |

## 4. Directory layout

```
my-shadcn-ui-nextjs/
├── AGENTS.md              AI entry point (English). Preserves the Next.js auto-generated block.
├── CLAUDE.md              "@AGENTS.md" only
├── README.md              Human readme (繁中)
├── UPDATE-SOP.md          Update procedure (繁中 + English commands)
├── CHANGELOG.md           One entry per sync round
├── .nvmrc                 Pinned Node major
├── reference/             Knowledge base for AI (readable without running anything)
│   ├── INDEX.md           Every item → paths, category, dependencies, related
│   ├── manifest.json      Upstream commit, CLI version, ui file hashes, per-item file lists
│   ├── SYNC-REPORT.md     Generated by the latest sync
│   ├── categories.json    Authored: component → category (Form, Overlay, Navigation, …)
│   ├── LICENSE-shadcn.md
│   ├── components/<name>/
│   │   ├── docs.official.md      generated
│   │   ├── AI-GUIDE.md           authored
│   │   └── snippets/*.tsx        authored, compiled and rendered
│   ├── ai-elements/<name>/       same shape as components/
│   ├── hooks/<name>.guide.md     authored (use-mobile, use-highlighted-code, …)
│   ├── guides/<section>/
│   │   ├── <topic>.official.md   generated
│   │   └── <topic>.guide.md      authored, only where it adds value
│   ├── blocks/INDEX.md  charts/INDEX.md   generated
│   ├── changelog/                generated
│   └── _archived/                authored guides of items removed upstream
├── registry/              Generated, never hand-edited
│   ├── examples/  showcase/  blocks/  charts/  _support/
├── components/ui/         Installed via the shadcn CLI
├── hooks/  lib/           Installed via the shadcn CLI
├── app/                   Browsing website
└── scripts/
    ├── sync/              Sync pipeline (TypeScript, run with tsx)
    └── verify/            Consistency checks + Playwright checks
```

Ownership rule: **generated** = `registry/**`, `**/*.official.md`, `reference/{INDEX.md,manifest.json,SYNC-REPORT.md}`, `reference/{blocks,charts,changelog}/**`, `components/ui/**`, CLI-installed `hooks/` and `lib/` files, generated route index. **Authored** = everything else (`AI-GUIDE.md`, `*.guide.md`, `snippets/**`, `categories.json`, root docs, scripts, `app/` shell). Sync writes only generated paths. Generated paths are excluded from Prettier/ESLint auto-fix so diffs reflect upstream only.

Doc pages without a single matching `components/ui` file (data-table, date-picker, typography, AI Elements built from trace/code-block/etc.) are still item pages; their `source` frontmatter lists the ui files they compose.

## 5. Sync pipeline (`npm run sync [-- --commit <sha>]`)

1. **Fetch**: shallow, sparse clone into `os.tmpdir()` at the given commit or latest `main`; only paths in the source map. Requires network and git.
2. **Import code** into `registry/`, applying the rewrite rules in §5.2.
3. **Convert docs**: MDX → Markdown. `<ComponentPreview name="x">` → fenced code block with the demo source and its repo path. `<ComponentSource name="x">` → path reference to the installed file. `<CodeTabs>`, `<Tabs>`, `<Steps>`, `<Step>`, callouts → plain Markdown. Site links → relative repo links when the target exists in the repo, otherwise kept as `https://ui.shadcn.com/...`. Unknown MDX constructs are kept verbatim and listed in the report.
4. **Install components**: install **every** item in upstream `registry/bases/base/ui` explicitly by name (not only `add --all`), then compare against the upstream list. (The probe showed `add --all` installed 63 files while upstream has 65 entries, e.g. `sonner` was missing.) Any mismatch is reported.
5. **Dependencies**: scan imports of all generated files; install missing npm packages; report them.
6. **Indexes**: `reference/INDEX.md`, `reference/manifest.json`, website route index.
7. **Report**: `reference/SYNC-REPORT.md` — added/removed/changed items, import failures, unconverted MDX, rewrite adaptations, installed packages, ui drift, and every authored guide needing review (its official inputs changed since its `synced_commit`).

Fails loudly (non-zero exit, clear message) if a source-map path is missing upstream, rather than producing partial output.

### 5.1 Determinism and the `components/ui` exception

Files derived from the upstream git commit are deterministic. `components/ui` comes from the CLI, which fetches the **live** registry, not the pinned commit (upstream `styles/` is a gitignored build output). The manifest records CLI version and a content hash per ui file; the report flags any ui file that changed between syncs. This is the only non-deterministic input and is documented in `UPDATE-SOP.md`.

### 5.2 Import rewrite rules

| Upstream import | Rewritten to | Notes |
|---|---|---|
| `@/styles/base-nova/ui/*`, `@/registry/bases/base/ui/*` | `@/components/ui/*` | exact match |
| `@/styles/base-rhea/ui/*` | `@/components/ui/*` | AI Elements and some AI-adjacent demos use the `base-rhea` style upstream. Upstream styles are class-token transforms of the same `bases/base/ui` sources (verified: `cn-button-variant-*` tokens), so the API is identical and only visual styling differs. Page shows a note "upstream preview uses base-rhea style" |
| `@/styles/base-nova/ui-rtl/*` | `@/components/ui/*`, rendered inside `DirectionProvider` with `dir="rtl"` | P1 verifies that the installed components render correctly in RTL. If not, P1 generates an RTL copy into `components/ui-rtl/` (initialize a temporary project with `shadcn init --rtl`, install the same components, copy them in) and rewrites to that instead |
| `@/registry/new-york-v4/ui/*` (charts) | `@/components/ui/*` | API differences adapted in the generated file with a marked comment; listed in the report |
| `@/registry/bases/base/{hooks,lib}/*` | `@/hooks/*`, `@/lib/*` | |
| site-internal `@/components/*`, `@/lib/*` | `@/registry/_support/*` | copied verbatim |

AI-related demos that depend on `ai`, `@ai-sdk/react`, `@shadcn/helpers`, `@shadcn/react`: packages are installed. Probe finding: upstream chat demos use a scripted mock transport (`createChat(...).transport({ delayMs, fallback })` from `@shadcn/helpers/ai-sdk`), so they run without a backend. Any demo that does require a live endpoint renders its static state and is marked "requires backend" in the page and the report. No API keys are used or stored.

## 6. `AI-GUIDE.md` template

Applies to every item page under `reference/components/` and `reference/ai-elements/`.

Frontmatter: `component`, `official_docs`, `source` (ui file list), `primitive` (Base UI module + docs URL, or `none`), `depends_on`, `related`, `category`, `synced_commit`, `authored: true`.

Header note: "Non-official guidance. Official docs take precedence."

Fixed sections (kept even if `N/A`):

1. When to use / when NOT to use (vs related components)
2. Anatomy (sub-component tree, required/optional, nesting rules)
3. Props & API (shadcn-level props/variants + key Base UI props, from type definitions)
4. Examples index (every official demo, showcase, and block using this item → what it demonstrates → path; unreferenced demos included)
5. Patterns (controlled/uncontrolled, forms, common compositions)
6. Styling & customization (className, adding variants, CSS variables, `data-*` state selectors, dark mode, RTL)
7. Extending (wrapping into domain components; what to edit in `ui/` vs wrap)
8. Accessibility (keyboard, aria, focus)
9. Pitfalls (incl. Radix habits that break on Base UI, e.g. `asChild` vs `render`)
10. Integration checklist (deps, providers, CSS variables, `components.json` aliases)

Authoring rules:
- Quote official sources with paths instead of paraphrasing.
- Every prop named must exist in `components/ui/*.tsx` or installed type definitions (checked by `verify`).
- Code in sections 5–7 lives in `snippets/*.tsx`, is compiled, and is rendered.
- `synced_commit` is set to the manifest commit the guide was checked against.

Cross-cutting authored guides (in `reference/guides/`):
- `integrating-into-another-project.guide.md` — how another project should consume this reference: matching `components.json` aliases, what to do if the target uses Radix or another style, copying a component vs installing via CLI, required providers and CSS variables.
- `choosing-components.guide.md` — decision table across similar components (Dialog/AlertDialog/Sheet/Drawer/Popover, Select/Combobox/NativeSelect/Command, Toast/Alert, …).
- `radix-habits-to-avoid.guide.md` — a "if you are about to write X (Radix-era habit) → write Y (Base UI)" lookup table, for agents whose training data is mostly Radix-era shadcn code. It does not teach Radix; every Y side is verified against installed Base UI types and `components/ui`.
- Theming, forms, and dark-mode guides only where they add value beyond the official text.

### 6.1 P3 review criteria (for each batch from a subagent)

All 10 sections present; no unverifiable prop names; snippets compile and render; every official demo appears in the examples index; pitfalls are concrete; no contradictions with `docs.official.md`. Failing guides go back to the writer with the specific failures.

## 7. Website (`app/`)

- `/` — categorized overview (from `categories.json`) with search.
- `/components/[name]` and `/ai-elements/[name]` — tabs: **Official** (doc sections in official order, live preview + source), **Showcase**, **Guide patterns** (labeled non-official).
- `/blocks/[name]`, `/charts/[name]`, `/guides/[...path]`, `/changelog`.
- Global dark-mode toggle and base-color theme switch (CSS variables only; one component style).
- Statically generated; routes derived from `manifest.json`.
- Implementation follows the Next.js 16 docs bundled in `node_modules/next/dist/docs/` (per the existing `AGENTS.md` rule), not training-data assumptions.

## 8. Verification (`npm run verify`)

1. `tsc --noEmit` over everything, including `registry/` and snippets.
2. `next build`.
3. Playwright render check: every page loads, no console errors, every demo container renders non-empty content, one screenshot per page into `.verify/` (gitignored).
4. Playwright overlay smoke check: for overlay components (Dialog, AlertDialog, Sheet, Drawer, Popover, HoverCard, Tooltip, DropdownMenu, ContextMenu, Menubar, Select, Combobox, Command dialog), open via trigger in the primary demo, assert content visible, close via Escape. Deeper interaction testing is out of scope.
5. Consistency script: every guide has all 10 sections and valid frontmatter; referenced demos, files, and props exist; `INDEX.md` matches the filesystem; every source-map item is present or reported.

Prerequisite documented in README/SOP: `npx playwright install chromium`.

## 9. Update SOP (`UPDATE-SOP.md`, referenced from `AGENTS.md`)

Trigger phrases listed in `AGENTS.md`: "更新 shadcn 參考專案", "update the shadcn reference", and similar.

1. Read `reference/manifest.json` (current commit, CLI version).
2. `npm run sync` (latest) or `npm run sync -- --commit <sha>`.
3. Read `reference/SYNC-REPORT.md`; summarize changes for the user before authoring.
4. Authored layer: write guides for new items; revise only affected sections for changed items; move guides of removed items to `reference/_archived/`; bump `synced_commit`; update `categories.json` for new items.
5. `npm run verify` must pass.
6. Add a `CHANGELOG.md` entry; local git commit.

Also documents: how to recover from a failed sync (`git checkout -- <generated paths>`), what to do when upstream restructures paths (update the source map in `scripts/sync/`, then re-run), and the `components/ui` determinism exception.

## 10. Portability

No absolute paths, no reliance on agent memory, global tools, or env vars. Node pinned via `.nvmrc` and `engines`; `package-lock.json` committed. Restore anywhere: copy or clone → `npm install` → `npx playwright install chromium` (only for verify). Sync additionally needs network access. Final acceptance includes the context-free subagent test (success criterion 4).

## 11. Execution phases

| Phase | Work | Executor | Exit gate |
|---|---|---|---|
| P0 Baseline | Commit current scaffold (63 installed components) as the starting point | Main agent | Clean git tree |
| P1 Infrastructure | Source map, sync pipeline, MDX conversion, rewrite rules (incl. rhea/RTL/charts decisions), dependency scan, indexes, website shell, verify scripts | Main agent | `sync` and `verify` green on a representative subset (one simple component, one overlay, one AI Element, one block, one chart, one RTL demo) |
| P2 Official import | Full import; fix or report every compile/render failure | Main agent | Full `verify` green on the official layer; report has no unexplained items |
| P3 Authored layer | All AI-GUIDEs, hook guides, cross-cutting guides, snippets, `categories.json` | Subagents in batches of ~8–10 related items, ≤4–5 concurrent; main agent reviews per §6.1 | Consistency checks green; user progress update after each batch |
| P4 Finish | Root docs, full verify, context-free agent test, SOP dry run (sync same commit → no upstream-derived diff) | Main agent + one test subagent | All success criteria met |

Progress lives in git commits and the implementation plan file so work resumes across sessions.

## 12. Risks

- Demos depending on site-only internals: copied into `registry/_support/`; unresolvable ones reported.
- Style substitution (`base-rhea` → `base-nova`) and chart API adaptation (`new-york-v4` → base) mean some pages look different from the official site. Each page shows a note; the report lists them.
- Upstream restructuring breaks the source map: sync fails loudly.
- Authored content can be wrong: mitigated by prop-existence checks, compiled snippets, review criteria, and the "official docs take precedence" rule.
- P3 token/time cost is large; batched with user check-ins and resumable.

## 13. Out of scope

Radix and React Aria variants; component styles other than `base-nova` (documented in theming guides, not installed); mirroring third-party library docs; community component examples; deep interaction/e2e testing beyond overlay smoke checks; pushing to any remote; deploying the website.
