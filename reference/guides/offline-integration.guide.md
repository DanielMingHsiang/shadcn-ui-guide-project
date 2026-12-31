# Offline integration — authored guide

> Non-official. How a target project in an **offline** environment (internal npm mirror only; no ui.shadcn.com, GitHub or MCP) uses this reference repo. `<REF_ROOT>` = the path of this repo on that machine.

## 1. Where the reference lives

Keep **one shared, read-only checkout** next to your projects, by convention:

```text
workspace/
├── shadcn-reference/   ← this repo (<REF_ROOT>)
└── my-app/             ← target project
```

Give Claude Code access to it from the target project (official docs: https://code.claude.com/docs/en/permissions.md#working-directories, online):

- one session: `claude --add-dir ../shadcn-reference`, or `/add-dir ../shadcn-reference` inside a session
- persistent: in `.claude/settings.local.json` (personal) or `.claude/settings.json` (shared; each teammate must trust the folder first):

```json
{ "permissions": { "additionalDirectories": ["../shadcn-reference"] } }
```

Then paste `reference/target-project-snippet.md` into the target's `CLAUDE.md` (or `AGENTS.md`) with `<REF_ROOT>` replaced, and copy the shadcn skill:

```bash
mkdir -p .claude/skills && cp -r <REF_ROOT>/.claude/skills/shadcn .claude/skills/
```

## 2. Start a new project

`shadcn init` needs the internet, so copy a starter instead:

```bash
cp -r <REF_ROOT>/templates/starter-next my-app      # or starter-vite
cd my-app && npm install                             # resolves from the npm mirror
npm run dev
```

Both starters use style `base-nova`, icons `lucide`, offline fonts (`@fontsource-variable/geist`), a theme provider, and `TooltipProvider` at the root. Their exact versions match `reference/VERSIONS.md`.

## 3. Add components (local registry, preferred)

Terminal 1, in `<REF_ROOT>` (Node only, no dependencies):

```bash
node scripts/registry-serve.mjs          # http://127.0.0.1:4319, serves <REF_ROOT>/public
```

Terminal 2, in the target project:

```bash
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dialog.json http://127.0.0.1:4319/r/sidebar.json
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add http://127.0.0.1:4319/r/dialog.json`

- Items are **self-contained**: each JSON already includes every ui/hook file it needs (e.g. `sidebar.json` also contains `hooks/use-mobile.ts`, `button`, `sheet`, …). npm dependencies are installed from your mirror.
- Existing files are never overwritten silently: identical files are skipped; for a **different** existing file the CLI asks in an interactive terminal (default: No) and skips it in non-interactive runs. Never pass `--overwrite` unless you mean it. A skipped, customized file may lack something the new item uses (e.g. a Button variant or size): diff it and check it still compiles.
- `REGISTRY_URL` makes the CLI read `colors/<baseColor>.json` and `index.json` from the local server instead of ui.shadcn.com.
- Tip: set it once for agent sessions in the target's `.claude/settings.local.json` → `{ "env": { "REGISTRY_URL": "http://127.0.0.1:4319/r" } }`, so the shadcn skill's `npx shadcn info` also works while the server runs.
- Available items: every `public/r/*.json` (ui components, hooks/lib, blocks such as `login-03.json`, `dashboard-01.json`). Each item's `deps.md` shows its exact command.
- `npx shadcn` must be resolvable offline: it is a dependency of both starters; in other projects install `shadcn` from the mirror first.

## 4. Add components (manual fallback)

Open the item's `deps.md`, copy the listed files to the same paths in the target, then `npm install <packages>` from the mirror. Keep the `@/` aliases from `components.json` (`@/components/ui`, `@/lib`, `@/hooks`).

## 5. Required project setup

- `components.json`: `"style": "base-nova"`, `"iconLibrary": "lucide"`, `"rsc": true` (Next) / `false` (Vite), aliases as in the starters.
- Global CSS: the theme variables in `reference/theming/tokens.md` (both `:root` and `.dark`) plus `@import "shadcn/tailwind.css"` and `tw-animate-css`, as in `templates/*/`.
- Providers at the app root: the theme provider (dark mode) and `TooltipProvider` (any tooltip or sidebar).
- No `next/font/google`, no remote images: they break offline builds. Use `@fontsource-variable/*` packages and local assets.
- RTL apps: set `"rtl": true` in `components.json` **before** adding components (the CLI then writes logical classes), and wrap the app in `DirectionProvider` with `direction="rtl"` (`reference/guides/rtl/index.official.md`).

## 6. What replaces each online command

| Online | Offline in this repo |
|---|---|
| `npx shadcn docs <c>` / ui.shadcn.com docs | `reference/components/<c>/docs.official.md`, `api.md`, `AI-GUIDE.md` |
| `npx shadcn search` / `list` | `reference/INDEX.md`, `reference/TASKS.md`, `reference/llms.txt` |
| `npx shadcn view <item>` | `registry/examples/`, `registry/showcase/`, `registry/blocks/` |
| `npx shadcn add <name>` | local registry (section 3) or `deps.md` (section 4) |
| `npx shadcn init` | `templates/starter-next`, `templates/starter-vite` |
| shadcn MCP server | not available; use the files above |
| `npx shadcn info` | works offline **only with** the local server running and `REGISTRY_URL=http://127.0.0.1:4319/r` (it fetches `index.json`) |

## 7. Versions

`reference/VERSIONS.md` lists what this reference was verified with. **The target project's own `package.json` wins.** If a copied item needs a newer version of a dependency (for example `@base-ui/react`), say so and ask before upgrading. Never overwrite a customized `components/ui/*` file; diff it against the reference copy first.
