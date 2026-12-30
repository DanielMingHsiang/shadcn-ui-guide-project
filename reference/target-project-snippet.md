# Paste into the target project's CLAUDE.md (or AGENTS.md)

Replace `<REF_ROOT>` with the path of the shadcn reference repo (e.g. `../shadcn-reference`) and paste everything below the line.

---

## shadcn/ui (offline reference)

This project uses shadcn/ui with **Base UI** primitives, style `base-nova`, icons `lucide`. The environment is offline (npm mirror only). The reference repo is at `<REF_ROOT>`.

Where to look, in order:
1. `<REF_ROOT>/reference/TASKS.md` — task → files ("login page", "form with validation", "data table", …)
2. `<REF_ROOT>/reference/INDEX.md` — one line per component; open `<REF_ROOT>/reference/components/<name>/AI-GUIDE.md` first, then `docs.official.md`, `api.md`, `examples.md`, `deps.md`
3. Working code: `<REF_ROOT>/registry/examples/`, `registry/showcase/`, `registry/blocks/`

Rules:
1. This project's installed code defines the API. The reference provides patterns; if they differ, follow the installed code and mention the difference.
2. Never overwrite an existing `components/ui/*` file. Diff it against `<REF_ROOT>/components/ui/<file>` first and ask the user before replacing anything.
3. Upgrades: diff the project file against the old and new reference versions and merge, keeping local customizations.
4. Install components from the local registry: run `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/<item>.json`. Fall back to copying the files listed in the item's `deps.md`.
5. Offline overrides for the shadcn skill: `npx shadcn docs`, `search`, `view`, `add <name>` and the shadcn MCP server do not work here. Use the reference files above instead. `npx shadcn info` works only while the local registry server runs and `REGISTRY_URL=http://127.0.0.1:4319/r` is set (it fetches `index.json`).
6. Base UI only: never write `asChild` (use `render`, plus `nativeButton={false}` for non-button elements) and never import `@radix-ui/*`. See `<REF_ROOT>/reference/guides/radix-habits-to-avoid.guide.md`.
7. Offline builds: no `next/font/google`, no remote images or CDN links.
8. Versions: this project's `package.json` wins. If a component needs a newer dependency than installed (compare `<REF_ROOT>/reference/VERSIONS.md`), say so and ask before upgrading.
