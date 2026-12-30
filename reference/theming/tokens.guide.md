# Theme tokens — authored guide

> Non-official. The full variable table (light/dark values and which components use each variable) is generated in [tokens.md](tokens.md). Official background: `reference/guides/core/theming.official.md`.

## How theming works here

- Colors are CSS variables in `app/globals.css`, defined once in `:root` (light) and once in `.dark` (dark). Values are **OKLCH** (`oklch(L C H)`).
- `@theme inline { --color-primary: var(--primary); … }` maps each variable to a Tailwind color, so `bg-primary`, `text-muted-foreground`, `border-border`, `ring-ring` work everywhere.
- Components only use semantic utilities (`bg-popover`, `text-destructive`), never raw palette colors. Change a variable and every component follows; no component edits are needed.
- Dark mode toggles the `.dark` class on `<html>` (theme provider in both starters; guides in `reference/guides/dark-mode/`).

## Token groups

| Group | Variables | Used for |
|---|---|---|
| Surfaces | `--background`/`--foreground`, `--card`/`--card-foreground`, `--popover`/`--popover-foreground` | page, cards, overlays (dialog, popover, menus, select) |
| Brand | `--primary`/`--primary-foreground`, `--secondary`/`--secondary-foreground`, `--accent`/`--accent-foreground` | buttons, selected states, highlights |
| Quiet | `--muted`/`--muted-foreground` | descriptions, footers, disabled-looking text |
| Feedback | `--destructive` | errors, destructive buttons, `data-invalid` fields |
| Lines & focus | `--border`, `--input`, `--ring` | borders, input borders, focus rings |
| Charts | `--chart-1` … `--chart-5` | `ChartConfig` colors (`var(--chart-1)`) |
| Sidebar | `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-accent`, `--sidebar-border`, `--sidebar-ring` (+ foregrounds) | the Sidebar component only, so the app shell can differ from content |
| Shape | `--radius` | base radius; components derive `rounded-*` from it |

## Recipes

**Rebrand.** Change `--primary` and `--primary-foreground` in both `:root` and `.dark`; keep foreground contrast at WCAG AA (4.5:1 for text). Usually also adjust `--ring` (focus) and `--sidebar-primary`.

**Rounder or sharper UI.** Change only `--radius` (e.g. `0.375rem` → sharper, `1rem` → rounder).

**New semantic color** (e.g. success):

```css
:root { --success: oklch(0.6 0.15 150); --success-foreground: oklch(0.98 0 0); }
.dark { --success: oklch(0.7 0.15 150); --success-foreground: oklch(0.15 0 0); }
@theme inline { --color-success: var(--success); --color-success-foreground: var(--success-foreground); }
```

Then use `bg-success text-success-foreground` and add a variant in your own wrapper instead of editing `components/ui/badge.tsx`.

**Copying tokens to a target project.** Copy the `:root`, `.dark` and `@theme inline` blocks from `app/globals.css` (or start from `templates/*`). Missing variables show up as transparent or black UI, typically popovers without a background (`--popover`) or invisible focus rings (`--ring`).

## Pitfalls

- Defining a variable only in `:root` → dark mode shows the light value. Define both.
- Using palette classes (`bg-zinc-900`) in app code → ignores the theme and dark mode. Use semantic tokens.
- Editing `--background` without `--foreground` → contrast breaks. Change pairs together.
- Chart colors hard-coded in components → use `var(--chart-n)` through `ChartConfig` (`reference/components/chart/AI-GUIDE.md`).
