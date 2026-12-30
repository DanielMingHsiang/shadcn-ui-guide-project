# shadcn/ui Reference Project — Design Spec

- Date: 2026-12-30
- Status: Draft rev 5 (self-review + two independent reviews incorporated)
- Baseline: shadcn CLI 4.24.1, Next.js 16.5.3, style `base-nova` (Base UI primitives), upstream `shadcn-ui/ui` `main` as probed on 2026-12-30

## 1. Purpose

Build a self-contained, portable reference project that captures the official shadcn/ui knowledge relevant to **new Base UI projects**, plus clearly-labeled authored teaching material. Primary consumers are **other AI agents** reading this repository's files to learn how to use, style, compose, and extend each component.

**Operating environment of consumers: offline.** Target projects are developed in an environment without internet access but **with an internal npm mirror** (`npm install` works; `ui.shadcn.com`, GitHub, and MCP do not). Therefore this repo is both:

1. the **knowledge source** that replaces online docs, `shadcn docs`, `shadcn search`, `shadcn view`, and the shadcn MCP server; and
2. the **component source** that replaces online `shadcn add`: primarily as a **local, offline shadcn registry** (`npx shadcn add <REF_ROOT>/public/r/<item>.json`, the CLI accepts local paths), with manual copying per `deps.md` as the fallback (§5.3); and
3. the **project starter**: offline `shadcn init` is impossible, so ready-made Next.js and Vite starters are provided (§6.6).

A minimal website exists to prove every example compiles and renders.

### Success criteria

1. Every upstream item in the source map (§3) is present, or listed in `reference/SYNC-REPORT.md` with the reason. Nothing is dropped silently.
2. Every item page meets its guide tier (§6.1) with compiled, rendered authored snippets.
3. `npm run verify` passes: typecheck, build, Playwright render + overlay smoke checks, Radix-pattern gate, consistency checks.
4. A fresh AI session with no prior context, reading only this repo, correctly answers a fixed set of 6–8 questions in `scripts/verify/qa.md` (English and Chinese), including "how do I update this project?", "how do I use Dialog with a form in an offline project?", "how do I start a new Vite project?", and "the target project's Button is customized — how do I add a new variant safely?".
5. The project works after being copied anywhere with only Node and npm (internal mirror is enough). Nothing depends on agent memory, absolute paths, global tools, env vars, or network — except `npm run sync`, which runs on a connected machine.
6. Re-running sync at the same upstream commit produces no diff, except the two documented exceptions in §5.1.
7. Both starters (Next.js, Vite) install from the npm mirror and build with no network access beyond npm, and items install into them from the local registry offline.

## 2. Decisions (agreed with user)

| Topic | Decision |
|---|---|
| Primitive library | **Base UI only**. Rationale: official shadcn/ui default for new projects since 2026-07-02 (upstream `changelog/2026-07-base-ui-default.mdx`); consumers are new projects |
| Component style | **`base-nova` only**; demos written for other styles are rewritten to it (§5.2) |
| Consumer environment | Offline with internal npm mirror (see §1) |
| Agent tools | **Claude Code only.** Entry: `CLAUDE.md` → `@AGENTS.md`; skills in `.claude/skills/`. No Codex/Cursor/Copilot entry files |
| Target frameworks | **Next.js (App Router) and Vite (React)**, both verified via starters. Component/demo code is framework-agnostic; Next-specific notes (`"use client"`, `next/link`, `next/image`, RSC) are called out in guides with the Vite equivalent. Other frameworks: official docs only, marked "unverified" |
| Install path in target projects | Local offline registry first (§5.3); manual copy per `deps.md` as fallback |
| Reference location in target projects | Kept as one shared read-only checkout, by convention a sibling folder `../shadcn-reference`. The paste-ready snippet uses a `<REF_ROOT>` placeholder set once per project, and the target project adds it to Claude Code via `additionalDirectories` in `.claude/settings.json` (documented) |
| AI Elements and charts | **In full scope**: full guides for AI Elements; all 70 charts adapted to Base UI |
| Guide tiers | Full / short / generated-only (§6.1) |
| Quality calibration | Delegated to the main agent (no owner sample review); mechanical gates + §6.4 judgment criteria |
| Versioning | Each sync round gets a release tag `YYYY.MM` (suffix `.N` if repeated) in `manifest.json`, `CHANGELOG.md`, README and the website home. Update cadence: on owner request; `UPDATE-SOP.md` suggests checking when upstream publishes a new changelog entry |
| Version policy vs target projects | `reference/VERSIONS.md` lists the verified versions (Next, React, Vite, Tailwind, `@base-ui/react`, lucide, …). Target project's own `package.json` wins; if a copied item needs a newer dependency, the agent states it and asks before upgrading |
| Official agent skills | Vendored from upstream `skills/` and installed in this repo; their network-dependent commands are overridden by offline rules in `AGENTS.md` (§6.3). MCP is documented but marked unusable offline |
| Language | **English** for `AGENTS.md`, guides, spec/plan. **Traditional Chinese** for `README.md` and `UPDATE-SOP.md` prose (commands stay English) |
| Scope | All official content relevant to new Base UI projects (§3), with an explicit exclusion list (§3.3) |
| Community content | Not included as examples; community registries only as links |
| Underlying library docs | Not mirrored. Key props extracted from installed type definitions; upstream links kept |
| Radix-era code | Never generated. `AGENTS.md` rule: "Base UI only — do not produce Radix patterns (`asChild`, `@radix-ui/*` imports, Radix-only props)". Enforced by a verify gate (§8) |
| Retrieval efficiency | Each piece of code stored once; two-level index; task-based lookup; `llms.txt`; token estimates (§4.1) |
| Authored guide scope | Judgment-only content is hand-written; API tables and example indexes are generated (§6) |
| Website | Option C: categorized index + item pages with tabs; no search, no theme switcher (§7) |
| Acceptance test | Lightweight context-free Q&A only (criterion 4); no new-project build test. Quality comes from verified examples |
| Knowledge persistence | In-repo documents only. `AGENTS.md` is the single AI entry point; `CLAUDE.md` stays `@AGENTS.md` |
| Version control | Local git only, one commit per milestone/sync round; never push |

## 3. Upstream source map

Repository `https://github.com/shadcn-ui/ui` (MIT; attribution in `reference/LICENSE-shadcn.md`). Counts are from the 2026-12-30 probe and informational — the requirement is "all of them".

### 3.1 Docs (`apps/v4/content/docs/`)

| Upstream | Count | Destination | Demos |
|---|---|---|---|
| `components/base/*.mdx` | 66 (incl. data-table, date-picker, typography, direction) | `reference/components/<name>/docs.official.md` | yes |
| `ai-elements/base/*.mdx` | 21 | `reference/ai-elements/<name>/docs.official.md` | yes |
| `react/*.mdx` (`@shadcn/react`) | 2 | `reference/guides/react/` | yes |
| `utils/*.mdx` | 2 | `reference/guides/utils/` | yes |
| `helpers/*.mdx` | 2 | `reference/guides/helpers/` | where present |
| `forms/*.mdx` | 5 | `reference/guides/forms/` | yes |
| `dark-mode/*.mdx` | 6 | `reference/guides/dark-mode/` | docs only |
| `rtl/*.mdx` | 4 | `reference/guides/rtl/` | docs only |
| `installation/*.mdx` | 11 | `reference/guides/installation/` | docs only |
| `(root)/*.mdx` minus exclusions | ~15 | `reference/guides/core/` | docs only |
| `registry/*.mdx` minus exclusions | ~14 | `reference/guides/registry/` | docs only |
| `changelog/*.mdx` | 58 | `reference/changelog/` | docs only |

`meta.json` files supply ordering and grouping.

### 3.2 Code and skills

| Upstream | Count | Destination | Notes |
|---|---|---|---|
| `apps/v4/examples/base/*.tsx` | 597 section demos | `registry/examples/` | 47 unreferenced by docs; imported and indexed as "unreferenced" |
| `apps/v4/registry/bases/base/examples/*-example.tsx` | 69 showcase files | `registry/showcase/` | |
| `apps/v4/registry/bases/base/blocks/*` | 30 blocks | `registry/blocks/` | |
| `apps/v4/registry/new-york-v4/charts/*.tsx` | 70 charts | `registry/charts/` | **No Base UI variant upstream.** Rewritten to base components and labeled **adapted**, not official (§5.2) |
| Site-internal files demos import | by transitive import scan | `registry/_support/` | Copied verbatim, imports rewritten |
| `skills/shadcn/**` | 1 skill (SKILL.md, cli, customization, rules/{base-vs-radix,composition,forms,icons,styling,chat,ui-sdk}, …) | `.claude/skills/shadcn/` | Installed copy for agents working in this repo; also the copy source for target projects |
| `skills/migrate-radix-to-base/**` | 1 skill (class mapping, consumer props, overlays, menus, …) | `reference/official-skills/migrate-radix-to-base/` | Reference material backing `radix-habits-to-avoid.guide.md`; not installed as an active skill |

Skills are vendored from the git commit (deterministic) rather than via `npx skills add`, which produces the same files but from a moving target.

### 3.3 Exclusions (not relevant to new Base UI projects)

`(root)/figma.mdx`, `(root)/_v0.mdx`, `(root)/legacy.mdx`, `(root)/javascript.mdx`, `registry/open-in-v0.mdx`, everything under `components/radix`, `components/aria`, `ai-elements/radix`, `ai-elements/aria`, and `bases/{radix,aria,ui-sdk}`. The list lives in the sync source map; excluded items are listed in the sync report so the exclusion is visible.

## 4. Directory layout

```
my-shadcn-ui-nextjs/
├── AGENTS.md              AI entry point (English). Preserves the Next.js auto-generated block.
├── CLAUDE.md              "@AGENTS.md" only
├── README.md              Human readme (繁中)
├── UPDATE-SOP.md          Update procedure (繁中 + English commands)
├── CHANGELOG.md           One entry per sync round
├── .nvmrc
├── .claude/skills/shadcn/  vendored official skill (generated)
├── public/r/*.json         generated local offline registry (§5.3)
├── templates/starter-next/ templates/starter-vite/   authored starters (§6.6)
├── reference/
│   ├── llms.txt           llms.txt-format entry for agents
│   ├── INDEX.md           One line per item: name, one-line purpose, guide path, ~tokens
│   ├── TASKS.md           Authored: task → files ("login page", "form + validation", "data table", …)
│   ├── manifest.json      Upstream commit, CLI version, file hashes, per-item files, per-guide inputs
│   ├── SYNC-REPORT.md
│   ├── VERSIONS.md        generated verified-version matrix
│   ├── categories.json    Authored
│   ├── LICENSE-shadcn.md
│   ├── components/<name>/
│   │   ├── docs.official.md   generated; demos referenced by path, not embedded
│   │   ├── api.md             generated: variants (parsed from cva), props, Base UI primitive props
│   │   ├── examples.md        generated: every demo/showcase/block using this item → path, section title
│   │   ├── deps.md            generated: ui files, hooks, lib, npm packages + versions to copy/install
│   │   ├── AI-GUIDE.md        authored
│   │   └── snippets/*.tsx     authored, compiled and rendered
│   ├── ai-elements/<name>/    same shape
│   ├── hooks/<name>.guide.md  authored
│   ├── theming/tokens.md      generated table from app/globals.css + authored usage column
│   ├── guides/<section>/<topic>.official.md | <topic>.guide.md
│   ├── official-skills/migrate-radix-to-base/   generated
│   ├── blocks/INDEX.md  charts/INDEX.md  changelog/   generated
│   └── _archived/
├── registry/              generated: examples/ showcase/ blocks/ charts/ _support/
├── components/ui/  hooks/  lib/     installed via the shadcn CLI
├── app/                   website
└── scripts/sync/  scripts/verify/
```

Ownership: **generated** = `registry/**`, `registry.json`, `public/r/**`, `reference/VERSIONS.md`, `**/*.official.md`, `**/{api,examples,deps}.md`, `reference/{llms.txt,INDEX.md,manifest.json,SYNC-REPORT.md}`, `reference/{blocks,charts,changelog,official-skills}/**`, generated columns of `tokens.md`, vendored skills, `components/ui/**`, CLI-installed `hooks/`/`lib/`, route index. **Authored** = everything else. Sync writes only generated paths. Generated paths are excluded from ESLint/Prettier (diffs reflect upstream only) but are still gated by `tsc` and `next build`.

Pages without a single matching ui file (data-table, date-picker, typography, AI Elements) are still item pages; `deps.md` lists the files they compose.

### 4.1 Retrieval design

- Agent reading path: `AGENTS.md` → `reference/TASKS.md` or `reference/INDEX.md` → item folder → only the files needed.
- Code exists once (in `registry/` or `components/ui/`); docs reference it by path.
- `INDEX.md` and `llms.txt` show an approximate token count per file so agents can budget reads.
- Per-item files stay small and single-purpose (docs / api / examples / deps / guide).

## 5. Sync pipeline (`npm run sync [-- --commit <sha>]`) — connected machine only

1. **Fetch**: shallow sparse clone into `os.tmpdir()` at the commit or latest `main`; only source-map paths.
2. **Import code** into `registry/` with §5.2 rewrites; vendor skills (§3.2).
3. **Convert docs**: MDX → Markdown, following the rules of upstream `apps/v4/lib/llm.ts` (`processMdxForLLMs`, the official MDX→LLM converter) where they apply, adapted so `<ComponentPreview>` becomes "section title + demo path" instead of embedded source. `<ComponentSource>` → path to the installed file. Tabs/Steps/callouts → plain Markdown. Site links → relative repo links when the target exists in the repo, otherwise kept as `https://ui.shadcn.com/...` and marked "(online)". Unknown constructs kept verbatim and reported.
4. **Install components**: every item in upstream `registry/bases/base/ui`, explicitly by name (the probe showed `add --all` installed 63 of 65, e.g. `sonner` missing); mismatches reported.
5. **Dependencies**: scan imports of generated files; `npm install --save-exact` missing packages; record per-item npm deps in `deps.md`.
6. **Generate** `api.md`, `examples.md`, `deps.md`, `tokens.md` generated columns, `INDEX.md`, `llms.txt`, `manifest.json`, route index.
7. **Local registry**: build `public/r/*.json` (§5.3).
8. **Report** `SYNC-REPORT.md`: added/removed/changed items, exclusions, import failures, unconverted MDX, rewrites/adaptations, new packages, ui drift, and guides needing review.

Fails loudly if a source-map path is missing upstream.

**Guides needing review**: `manifest.json` stores, per authored guide, its input files (its `docs.official.md`, `api.md`, demos, ui files) and their hashes at authoring time. A guide is flagged only when an input hash changed; the report shows which inputs changed.

### 5.1 Determinism exceptions

1. `components/ui` comes from the CLI's **live** registry, not the pinned commit (upstream `styles/` is gitignored build output). Manifest stores CLI version and per-file hashes; drift is reported.
2. `package-lock.json` changes when sync installs new packages.

### 5.2 Rewrite rules

| Upstream | Rewritten to | Notes |
|---|---|---|
| `@/styles/base-nova/ui/*`, `@/registry/bases/base/ui/*` | `@/components/ui/*` | |
| `@/styles/base-rhea/ui/*` | `@/components/ui/*` | Styles are class-token transforms of the same base sources (verified on button: `cn-button-variant-*`), so API is identical. P1 renders 3–5 AI Elements to confirm the nova result is coherent; pages note "upstream preview uses base-rhea" |
| `@/styles/base-nova/ui-rtl/*` | `@/components/ui/*` in `DirectionProvider dir="rtl"` | Same mapping as upstream `lib/llm.ts`. Fallback (separate RTL copy) only if verify fails |
| `<IconPlaceholder lucide="X" tabler=… />` from `@/app/(create)/components/icon-placeholder` (130 files) | `<X />` + `import { X } from "lucide-react"` | Matches `components.json` `iconLibrary: lucide`. Icon conventions documented in the icons guide |
| `@/registry/new-york-v4/ui/*` (charts) | `@/components/ui/*` | Radix APIs adapted; each file gets a header comment "Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file"; labeled **adapted** in INDEX and pages |
| `@/registry/bases/base/{hooks,lib}/*` | `@/hooks/*`, `@/lib/*` | |
| other site-internal `@/components/*`, `@/lib/*` | `@/registry/_support/*` | |

AI demos: `ai`, `@ai-sdk/react`, `@shadcn/helpers`, `@shadcn/react` installed. Upstream chat demos use a scripted mock transport (`createChat(...).transport(...)`), so they run without a backend. Any demo needing a live endpoint renders static state and is marked "requires backend".

### 5.3 Local offline registry

The repo is also a shadcn registry: a generated `registry.json` describes every ui item, hook, lib, block, and selected examples, and `shadcn build` writes `public/r/<item>.json`. `registryDependencies` point to local file paths (`<REF_ROOT>/public/r/<dep>.json`), never to `ui.shadcn.com`, so `npx shadcn add <REF_ROOT>/public/r/dialog.json` installs the item, its dependencies, npm packages (from the mirror), and CSS variables with no other network access.

`<REF_ROOT>` handling: items are built with relative/placeholder dependency references; the offline guide documents the one command to resolve them for a given location (decided in the P1 spike: relative paths if the CLI resolves them, otherwise a small `scripts/registry-localize` that rewrites paths for the current location).

**P1 spike gate**: with network disabled for the shadcn host, install button, dialog, and one block into a fresh starter. If it works, the registry is the primary path. If not, the registry is dropped and manual copy per `deps.md` is the documented path; the spec's other parts are unaffected.

## 6. Authored layer

### 6.1 `AI-GUIDE.md` (every item under `components/` and `ai-elements/`)

Frontmatter: `component`, `category`, `primitive` (Base UI module or `none`), `related`, `authored: true`. (Inputs and hashes live in `manifest.json`.)

Header: "Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence."

**Full form** sections:
1. When to use / when NOT to use (vs related items)
2. Anatomy (sub-component tree, required/optional, nesting)
3. Patterns (controlled/uncontrolled, forms, common compositions; each with a snippet)
4. Styling & customization (className, adding variants, CSS variables, `data-*` state selectors, dark mode, RTL)
5. Extending (domain wrappers; edit `ui/` vs wrap)
6. Accessibility
7. Pitfalls (Base UI specifics; Radix habits)
8. Offline integration checklist (files to copy from `deps.md`, npm packages, providers, CSS variables, aliases)

**Tiers.** *Full form* for ~20 complex or heavily used items (e.g. form/field, dialog, sheet, drawer, combobox, select, command, data-table, sidebar, date-picker, calendar, dropdown-menu, tabs, toast, chart, and the core AI Elements such as chat, message, prompt-input, tool). *Short form* for the rest that carry real usage decisions. *Generated-only* (no AI-GUIDE; `docs.official.md` + `api.md` + `examples.md` suffice) for trivial items. Tier per item is recorded in `categories.json` (`tier: full|short|generated`) and decided at the start of P3.

**Short form** for simple, stateless, sub-component-free items (e.g. kbd, separator, skeleton, aspect-ratio, label, spinner): sections 1, 4, 7, 8 only. The list is decided in P3 and recorded in `categories.json` (`form: "short"`).

Rules: quote official sources by path; every prop named must exist in `api.md`/installed types (checked); code in sections 3–5 lives in `snippets/*.tsx`, compiled and rendered; do not restate rules already in the vendored official skill — link to them.

### 6.2 Cross-cutting guides (`reference/guides/`)

- `offline-integration.guide.md` — the primary consumer workflow: copy the shadcn skill and a paste-ready `AGENTS.md` snippet into the target project; copy files listed in `deps.md`; install npm packages from the mirror; required `components.json`, `globals.css` tokens, providers; what replaces each online command.
- `choosing-components.guide.md` — decision tables (Dialog/AlertDialog/Sheet/Drawer/Popover, Select/Combobox/NativeSelect/Command, Toast/Alert, …).
- `radix-habits-to-avoid.guide.md` — "about to write X → write Y" table; built on the official `skills/shadcn/rules/base-vs-radix.md` and `migrate-radix-to-base/*`, linking to them and adding only verified extras.
- `icons.guide.md` — lucide conventions, `data-icon` usage, switching icon libraries.
- Theming/forms/dark-mode guides only where they add value beyond official text and `tokens.md`.

### 6.3 Offline rules in `AGENTS.md`

Overrides for the vendored skill: `shadcn docs` / `search` / `view` / MCP and `shadcn add <name>` (online registry) are unavailable offline → use, respectively, `docs.official.md` + `api.md`, `INDEX.md`/`TASKS.md`, `registry/`, and `shadcn add <REF_ROOT>/public/r/<item>.json` (local registry) or copying per `deps.md`. `shadcn info` is local and allowed. The same rules are included in the paste-ready snippet for target projects.

### 6.4 P3 review criteria

Required sections for the form present; prop names verifiable; snippets compile and render; pitfalls concrete; no contradiction with official docs or the official skill. Failing guides go back to the writer with specific failures.

### 6.5 Rules for agents in target projects (in the paste-ready snippet)

1. The target project's installed code defines the API; the reference provides patterns.
2. Never overwrite an existing `components/ui/*` file in the target project. Diff against the reference first and ask the user.
3. Upgrades: diff the target's file against the old and new reference versions and merge, preserving local customizations.
4. Prefer installing from the local registry; fall back to copying per `deps.md`.
5. Offline overrides from §6.3 apply.

### 6.6 Starters

`templates/starter-next/` and `templates/starter-vite/`: minimal projects with `components.json` (rsc true/false respectively), `globals.css` tokens, `lib/utils`, providers (Tooltip, theme), Button installed, and a README. Verified by `verify` (install + build). The offline guide shows: copy starter → `npm install` (mirror) → add items from the local registry.

## 7. Website (`app/`) — option C

- `/` — categorized index from `categories.json` (no search).
- `/components/[name]`, `/ai-elements/[name]` — tabs: **Official** (doc sections in order, live preview + source), **Showcase**, **Guide patterns** (non-official).
- `/blocks/[name]`, `/charts/[name]` (adapted label), `/guides/[...path]`.
- No theme switcher; the scaffold's existing `d` dark-mode hotkey stays.
- Static generation; routes from `manifest.json`. Implementation follows the Next.js 16 docs in `node_modules/next/dist/docs/`.

## 8. Verification (`npm run verify`)

1. `tsc --noEmit` over everything (incl. `registry/`, snippets).
2. `next build`.
3. Playwright render check: every page loads, no console errors, every demo container non-empty. Screenshots only with `--screenshots` (to `.verify/`, gitignored).
4. Playwright overlay smoke: Dialog, AlertDialog, Sheet, Drawer, Popover, HoverCard, Tooltip, DropdownMenu, ContextMenu, Menubar, Select, Combobox, Command dialog — open via trigger, content visible, Escape closes.
5. Radix-pattern gate: no `asChild`, `@radix-ui/`, or `IconPlaceholder` in any generated or authored code (exceptions only inside the Radix-habits guide's "X" column and vendored official skill files).
6. Consistency: required guide sections per form; referenced paths/props exist; `INDEX.md`/`llms.txt` match the filesystem; every source-map item present or reported.

7. Starters: `npm install` + build for `templates/starter-next` and `templates/starter-vite`; local-registry install of a sample item into a temp copy of each.

Steps 3–4 need `npx playwright install chromium`; on an offline machine without browsers, `npm run verify -- --no-browser` runs steps 1, 2, 5, 6.

## 9. Update SOP (`UPDATE-SOP.md`, referenced from `AGENTS.md`)

Trigger phrases in `AGENTS.md`: "更新 shadcn 參考專案", "update the shadcn reference", and similar.

On a **connected** machine:
1. Read `reference/manifest.json`.
2. `npm run sync` or `npm run sync -- --commit <sha>`.
3. Read `SYNC-REPORT.md`; summarize changes for the user before authoring.
4. Authored layer: guides for new items; revise flagged guides (only affected parts); archive removed items; update `categories.json` and `TASKS.md`.
5. `npm run verify`.
6. Set the release tag; `CHANGELOG.md` entry; local git commit.
7. Transfer the repo to the offline environment (copy or git bundle); there run `npm install` against the mirror.

Also documents failed-sync recovery (`git checkout -- <generated paths>`), upstream path restructuring (update source map, re-run), and the §5.1 exceptions.

## 10. Portability

No absolute paths, memory, global tools, or env vars. Node pinned via `.nvmrc` and `engines`; exact versions and `package-lock.json` committed. No install-time network downloads beyond npm packages (Playwright browsers are optional). Restore: copy/clone → `npm install`.

## 11. Execution phases

| Phase | Work | Executor | Exit gate |
|---|---|---|---|
| P0 Baseline | Commit current scaffold | Main agent | Clean tree |
| P1 Infrastructure | Source map, sync, MDX conversion, rewrites (rhea/RTL/IconPlaceholder/charts), dep scan, generators, website shell, verify | Main agent | `sync` + `verify` green on a subset: one simple component, one overlay, one AI Element, one block, one chart, one RTL demo, one IconPlaceholder showcase; local-registry spike (§5.3) decided |
| P2 Official import | Full import; fix or report every failure | Main agent | Full `verify` green; report has no unexplained items |
| P3 Authored layer | AI-GUIDEs, hook guides, cross-cutting guides, `TASKS.md`, `categories.json`, snippets, tokens usage column | Subagents, batches of ~8–10 related items, ≤4–5 concurrent; main agent reviews (§6.4) | Consistency green; user update per batch |
| P4 Finish | Root docs, offline snippet, starters (Next + Vite) verified, full verify, context-free Q&A test, SOP dry run (same commit → no diff beyond §5.1) | Main agent + one test subagent | All success criteria met |

Progress lives in git commits and the implementation plan file.

## 12. Risks

- Site-only internals: copied into `_support/`; unresolvable ones reported.
- Style substitution and chart adaptation make some pages differ from the official site; labeled and reported.
- Upstream restructuring: sync fails loudly.
- Authored content errors: prop checks, compiled snippets, review criteria, official-precedence rule, Radix gate.
- Vendored skill instructs network commands: overridden by `AGENTS.md` offline rules; the skill files themselves are not edited.
- P3 cost: batched, resumable, with check-ins.

## 13. Out of scope

Radix/React Aria/ui-sdk variants; styles other than `base-nova`; mirroring third-party docs; community examples; MCP setup; deep e2e tests; search and theme switching on the website; new-project acceptance test; entry files for agent tools other than Claude Code; verified support for frameworks other than Next.js and Vite; pushing to a remote; deploying the website.
