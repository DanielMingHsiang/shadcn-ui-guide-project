---
component: card
category: Data display
primitive: none
related: [item, empty, chart, table, separator, accordion]
authored: true
---

# Card — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/card.tsx`

## 1. When to use

Use **Card** for a self-contained surface with a title and optional description, header action, body and footer: a login form, a KPI tile, a chart panel, a settings section, a pricing tier. It is plain `div` markup (no Base UI primitive, no client JS), so it works in React Server Components.

Always use the full composition (`CardHeader` › `CardTitle` / `CardDescription` / `CardAction`, `CardContent`, `CardFooter`) instead of putting everything in `CardContent` (official rule: `.claude/skills/shadcn/rules/composition.md` → Card structure).

| Need | Use instead |
|---|---|
| A row in a list (media + title + description + actions) | Item inside ItemGroup |
| "Nothing here yet" placeholder with a call to action | Empty (it can sit inside a Card) |
| Callout or status message in the page flow | Alert |
| Collapsible sections | Accordion / Collapsible |
| Tabular records | Table / Data Table, optionally inside a Card |

Official demos: `registry/examples/card-demo.tsx` (login form with header action and footer), `card-small.tsx`, `card-spacing.tsx`, `card-edge-to-edge.tsx`, `card-image.tsx`; all variants in `registry/showcase/card-example.tsx`. Real-world grids: `registry/blocks/dashboard-01/components/section-cards.tsx` (KPI cards with `CardAction` badges), `registry/blocks/login-01/`.

## 4. Styling & customization

- **Size.** `size="sm"` (`"default" | "sm"`) sets `data-size="sm"` and shrinks spacing and `CardTitle` text through `group-data-[size=sm]/card:` (`registry/examples/card-small.tsx`).
- **Spacing variable.** All parts use `--card-spacing` (default `--spacing(4)`, sm `--spacing(3)`) for the section gap and inset. Change it per card with an arbitrary property: `className="[--card-spacing:--spacing(6)]"` (`registry/examples/card-spacing.tsx`). Older copies of `card.tsx` without the variable need the Changelog edits in `docs.official.md`.
- **Edge-to-edge content.** `-mx-(--card-spacing)` on a child makes it bleed to the card edges while staying aligned; above a footer add `-mb-(--card-spacing)` on `CardContent` (`registry/examples/card-edge-to-edge.tsx`).
- **Images.** An `<img>` as first child removes the top padding (`has-[>img:first-child]:pt-0`) and gets top-rounded corners; as last child, bottom-rounded (`registry/examples/card-image.tsx`).
- **Header layout.** `CardAction` switches the header to a two-column grid and sits top-right, spanning the title and description rows. A header with class `border-b` gets bottom padding automatically (`[.border-b]:pb-(--card-spacing)`). The header is a `@container/card-header` and the root is `group/card`, so container queries and `group-data-[size=sm]/card:` work inside.
- **Footer.** Has `border-t bg-muted/50` and the card drops its bottom padding when a footer exists. Align actions with `className="justify-end gap-2"`.
- **Surface.** `bg-card text-card-foreground`, a `ring-1 ring-foreground/10` (not a border) and `rounded-xl`. Keep colors on tokens; use `className` for layout (`max-w-sm`, `w-full`) only (`.claude/skills/shadcn/rules/styling.md`).
- **Slots.** `data-slot="card"`, `card-header`, `card-title`, `card-description`, `card-action`, `card-content`, `card-footer`; style children from a parent grid with e.g. `*:data-[slot=card]:shadow-xs` (as `section-cards.tsx` does).
- **Tokens.** `--card`, `--card-foreground`, `--muted` (footer), `--muted-foreground` (description), `--border` (footer border) (`reference/theming/tokens.md`). `CardTitle` uses `font-heading` (mapped to `--font-heading` in the global CSS theme).
- **RTL.** `components/ui-rtl/card.tsx`, demo `registry/examples/card-rtl.tsx`.

## 7. Pitfalls

- **Everything in `CardContent`.** Symptom: title has body styling, no header grid, action not aligned. Fix: put title/description/action in `CardHeader` and buttons in `CardFooter`.
- **`CardTitle` is a `div`.** Symptom: the page outline has no heading for the card. Fix: nest a heading (`<CardTitle><h2>…</h2></CardTitle>`) or add `role="heading"` plus `aria-level`; Card parts have no `render` prop to swap the tag.
- **Padding classes on parts.** Symptom: `p-6` on `CardContent` misaligns it with the header. Cause: parts share `--card-spacing`. Fix: change `--card-spacing` on the root instead.
- **Colored cards via `className`.** `bg-blue-100 text-blue-900` breaks dark mode. Fix: tokens or a theme variable (`.claude/skills/shadcn/rules/styling.md`).
- **`space-y-*` inside content.** Fix: `flex flex-col gap-*` (official styling rule); the Card root already uses `gap-(--card-spacing)` between sections.
- **Clickable whole card.** A `<Card onClick>` is not keyboard-accessible. Fix: put a real link/button in the title (or use Item rendered as a link for list rows).
- **Radix-era `asChild` on Card.** Card has neither `asChild` nor `render` (plain div). Wrap it in a link only if the card contains no other interactive elements.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/card.json`. Demos also use `button.json`, `input.json`, `label.json`, `badge.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `cn` (the card file itself imports nothing else); demos add `@base-ui/react`, `class-variance-authority`, `lucide-react`.
- [ ] Tokens `--card`, `--card-foreground`, `--muted`, `--muted-foreground`, `--border`, and `--font-heading` in the `@theme` block (`reference/theming/tokens.md`).
- [ ] No provider required; no `"use client"` needed (server-safe).
- [ ] Existing customized `components/ui/card.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
