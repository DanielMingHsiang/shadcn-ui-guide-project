# Changelog

## 2026.12
- Initial reference: upstream `shadcn-ui/ui` @ `00d00f6a6c64c5854dcfa5be1351d9f00c57383c`, shadcn CLI 4.24.1, style `base-nova` (Base UI), Next.js 16.5.3.
- Imported: 66 component doc pages + 21 AI Elements + 1 ui-only item (sonner), ~600 section demos, 69 showcases, 28 blocks (`preview`, `preview-02` quarantined as site-only), 70 charts adapted from new-york-v4, form demos adapted from new-york-v4, all official guides (forms, dark mode, RTL, installation, core, registry, helpers, react, utils) and 58 changelog entries. Excluded: figma, v0, legacy, javascript docs.
- Authored: 80 AI guides (20 full, 60 short; 7 trivial items generated-only) with 87 compiled, rendered snippets; cross-cutting guides (offline integration, choosing components, Radix habits to avoid, icons, theme tokens), hook guides, `TASKS.md`, target-project snippet.
- Local offline registry (`public/r`, self-contained items, `scripts/registry-serve.mjs` + `REGISTRY_URL`); mirrored `colors/*.json` and `index.json` so `shadcn add` and `shadcn info` work offline.
- Starters: `templates/starter-next`, `templates/starter-vite` (offline fonts, TooltipProvider).
- Overrides (Base UI adaptations): `registry/charts/chart-area-interactive.tsx`, `registry/charts/chart-pie-interactive.tsx` (Select `string | null`), `registry/examples/calendar-hijri.tsx` (react-day-picker v10 → `@daypicker/persian`, no Google font), 5 form demos (`form-{rhf,formisch,tanstack}-select`, `form-{formisch,tanstack}-complex`: Select API).
- Offline rewrites: remote demo images → `/placeholders/*.svg`; `IconPlaceholder` → lucide imports; referenced upstream `public/` assets copied.
