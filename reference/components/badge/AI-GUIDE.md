---
component: badge
category: Data display
primitive: "@base-ui/react/use-render"
related: [button, avatar, kbd, item, table]
authored: true
---

# Badge — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/badge.tsx`

## 1. When to use

Use **Badge** for a short, non-interactive label attached to something else: a status in a table cell ("Paid", "Overdue"), a count in a tab, a plan tier, a trend delta in a KPI card, a tag. It is a `span` built with Base UI `useRender`, so `render` can turn it into a link. The official rule is to use Badge instead of hand-styled pill spans (`.claude/skills/shadcn/rules/composition.md` → Use Badge instead of custom styled spans).

| Need | Use instead |
|---|---|
| A clickable action | Button (sizes xs / sm) |
| Keyboard shortcut hint | Kbd |
| Removable tag chips in a multi-select | Combobox chips (`ComboboxChip`) |
| Presence dot on a profile picture | `AvatarBadge` |
| Message that needs a title/description | Alert |

Official demos: `registry/examples/badge-demo.tsx`, `badge-variants.tsx`, `badge-icon.tsx`, `badge-spinner.tsx`, `badge-link.tsx`, `badge-colors.tsx`; all variants in `registry/showcase/badge-example.tsx`. In context: `registry/blocks/dashboard-01/components/section-cards.tsx` (trend badges in `CardAction`) and `data-table.tsx` (status cells, tab counts).

## 4. Styling & customization

- **Variants.** `variant`: `default`, `secondary`, `destructive`, `outline`, `ghost`, `link` (`badgeVariants` in `api.md`). `destructive` is a tinted background (`bg-destructive/10 text-destructive`), not a solid red pill.
- **Icons.** Put `data-icon="inline-start"` or `data-icon="inline-end"` on the icon (or `Spinner`) to tighten padding on that side; icons are forced to `size-3` by the ui file, so do not add sizing classes (`.claude/skills/shadcn/rules/icons.md`; demos `badge-icon.tsx`, `badge-spinner.tsx`).
- **Link badges.** `render={<a href="…" />}`; the `[a]:hover:` styles in each variant then apply (`registry/examples/badge-link.tsx`). Next.js: `render={<Link href="…" />}` from `next/link`; Vite: your router's `Link`.
- **Custom colors.** The docs show raw classes (`bg-green-50 dark:bg-green-800`, `registry/examples/badge-colors.tsx`); the styling rule prefers variants or a theme CSS variable for status colors (`.claude/skills/shadcn/rules/styling.md` → No raw color values for status/state indicators).
- **Shape and size.** Fixed `h-5`, `rounded-4xl`, `text-xs`, `whitespace-nowrap`. Count bubbles: `className="size-5 rounded-full px-1"` (as `dashboard-01` does for tab counts via `**:data-[slot=badge]:…`).
- **Slots / state.** `useRender` state becomes `data-slot="badge"` and `data-variant`, so parents can target `**:data-[slot=badge]:…`.
- **Invalid state.** `aria-invalid` switches the border/ring to `--destructive`.
- **Tokens.** `--primary`, `--secondary`, `--destructive`, `--border`, `--muted`, `--ring` plus their foregrounds (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/badge.tsx`, demo `registry/examples/badge-rtl.tsx`.

## 7. Pitfalls

- **`asChild` for a link badge.** Symptom: `<span>` wrapping `<a>`, hover styles missing. Fix: `render={<a href="…" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md` lists Badge among `render` components).
- **Adding `nativeButton`.** Badge is `useRender`, not a Base UI Button; there is no `nativeButton` prop. If it must be clickable, use a Button instead.
- **Clickable `<Badge onClick>`.** A span is not focusable or keyboard-operable. Fix: Button, or Badge rendered as `<a>`/`<button>` via `render`.
- **Hand-rolled pills.** `<span className="rounded-full bg-green-100 px-2 …">` drifts from the theme. Fix: `Badge variant="secondary"` or a token-based class.
- **Long text.** `whitespace-nowrap` + `overflow-hidden` clips long labels without ellipsis. Fix: keep labels short, or add `truncate` and a `max-w-*` plus a `title`.
- **Icon sizing classes.** `className="size-4"` on an icon is overridden by `[&>svg]:size-3!`. Fix: do not size icons inside Badge.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/badge.json` (add `spinner.json` for the spinner demo). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react` (`useRender`, `mergeProps`), `class-variance-authority`, `cn`; demos add `lucide-react`.
- [ ] Tokens `--primary`, `--secondary`, `--destructive`, `--border`, `--muted`, `--ring` and foregrounds (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/badge.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
