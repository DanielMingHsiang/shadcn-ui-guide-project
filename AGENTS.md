# AGENTS.md — shadcn/ui Base UI offline reference

This repository is a **reference for AI coding agents** building new **Next.js or Vite** projects with **shadcn/ui on Base UI** (style `base-nova`, icons `lucide`) in an **offline** environment (internal npm mirror only). It contains every official Base UI doc, demo, showcase and block, generated API/dependency files, a **local offline shadcn registry**, two **starters**, and authored usage guides. Release and upstream commit: `reference/manifest.json` (`release`, `upstream.commit`).

## 1. Find things fast

1. **By task:** `reference/TASKS.md` (login page, form + validation, data table, sidebar shell, chat UI, …).
2. **By component:** `reference/INDEX.md` (one line per item, with guide token counts) or `reference/llms.txt`.
3. **Inside an item folder** (`reference/components/<name>/`, `reference/ai-elements/<name>/`), read only what you need:
   - `AI-GUIDE.md`: how to use it, patterns, pitfalls (authored; tiers full/short; 7 trivial items have none)
   - `docs.official.md`: official docs text (demos referenced by path)
   - `api.md`: exports, variants, props (generated from source + types)
   - `examples.md`: every official demo, showcase, and block using it
   - `deps.md`: files and npm packages to install, plus the offline install command
   - `snippets/*.tsx`: authored, compiled examples
4. **Code:** `registry/examples/` (section demos), `registry/showcase/` (all variants), `registry/blocks/` (full pages), `registry/charts/` (adapted from Radix new-york-v4), installed components in `components/ui/` (RTL set in `components/ui-rtl/`), `hooks/`, `lib/`.
5. **Cross-cutting guides:** `reference/guides/offline-integration.guide.md`, `choosing-components.guide.md`, `radix-habits-to-avoid.guide.md`, `icons.guide.md`, `reference/theming/tokens.md` + `tokens.guide.md`, `reference/hooks/*.guide.md`. Official guides (forms, dark mode, RTL, installation, CLI, registry, theming): `reference/guides/<section>/*.official.md`; upstream changelog: `reference/changelog/`.

## 2. Rules

- **Base UI only.** Never write `asChild` (use `render`, plus `nativeButton={false}` when the rendered element is not a `<button>`) and never import `@radix-ui/*`. Table of Radix habits and their replacements: `reference/guides/radix-habits-to-avoid.guide.md`.
- **Offline-safe.** No `next/font/google`, no remote images, no CDN links. Use `@fontsource-variable/*` and local assets.
- **Official over authored.** `docs.official.md` and `api.md` win over `AI-GUIDE.md`; installed source (`components/ui/*.tsx`) wins over both when they disagree.
- **Generated paths are never hand-edited.** They are rewritten by `npm run sync`: `registry/**`, `registry.json`, `public/r/**`, `public/avatars/**`, `public/placeholder.svg`, `**/*.official.md`, `reference/**/{api,examples,deps}.md`, `reference/{INDEX.md,llms.txt,manifest.json,SYNC-REPORT.md,VERSIONS.md}`, `reference/theming/tokens.md`, `reference/{blocks,charts,changelog,official-skills}/**`, `.claude/skills/shadcn/**`, `components/ui/**`, `components/ui-rtl/**`, CLI-installed `hooks/` and `lib/` files, `app/_generated/**`. To change generated code, add an override in `scripts/sync/overrides/` (see its README).
- **Authored paths:** `AGENTS.md`, `README.md`, `UPDATE-SOP.md`, `CHANGELOG.md`, `reference/**/AI-GUIDE.md`, `reference/**/snippets/**`, `reference/**/*.guide.md`, `reference/{TASKS.md,categories.json,guide-stamps.json,target-project-snippet.md}`, `scripts/**`, `templates/**`, `app/` (except `_generated`), `public/placeholders/**`.

## 3. The vendored shadcn skill offline

`.claude/skills/shadcn/` is the official skill, copied verbatim. Some of its instructions need the internet. Override them like this:

| Skill says | Offline here |
|---|---|
| `npx shadcn docs <c>` / fetch ui.shadcn.com | `reference/components/<c>/docs.official.md`, `api.md`, `AI-GUIDE.md` |
| `npx shadcn search` / `list` | `reference/INDEX.md`, `reference/TASKS.md`, `reference/llms.txt` |
| `npx shadcn view` | `registry/examples/`, `registry/showcase/`, `registry/blocks/` |
| `npx shadcn add <name>` | local registry: `node scripts/registry-serve.mjs` + `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/<item>.json`, or copy per `deps.md` |
| `npx shadcn info` | works only while the local registry server runs and `REGISTRY_URL` is set |
| shadcn MCP | unavailable |

## 4. Using this reference from another project

`reference/guides/offline-integration.guide.md` (setup, starters, local registry, required tokens and providers) and `reference/target-project-snippet.md` (paste into the target's CLAUDE.md). The target project's installed code and `package.json` win; never overwrite its customized `components/ui/*` files without diffing and asking.

## 5. Updating this reference

When the user says **"更新 shadcn 參考專案"**, **"update the shadcn reference"**, **"sync shadcn"** or similar: follow `UPDATE-SOP.md` exactly, step by step (needs a machine with internet).

## 6. Commands

| Command | Purpose |
|---|---|
| `npm run dev` / `npm run build` | verification website (every demo, showcase, block, chart, guide) |
| `npm test` | unit tests of the sync/verify tooling |
| `npm run verify` | full gate: tests, typecheck, Radix/offline gate, consistency, build, Playwright, starters (`--no-browser`, `--skip-starters`, `--screenshots`) |
| `npm run sync` | re-import upstream (connected machine only; see UPDATE-SOP.md) |
| `npm run guide:stamp -- <key>` | record a guide's input hashes after editing it |
| `node scripts/registry-serve.mjs` | serve the local offline registry on port 4319 |

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
