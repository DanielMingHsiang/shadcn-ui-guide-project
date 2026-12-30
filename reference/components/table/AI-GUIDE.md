---
component: table
category: Data display
primitive: none
related: [data-table, card, item, badge, checkbox, dropdown-menu, empty, pagination]
authored: true
---

# Table — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/table.tsx`

## 1. When to use

Use **Table** for static or lightly interactive tabular data rendered from an array: invoices, order lines, a pricing comparison, a short member list. It is styled native table markup (`table`, `thead`, `tbody`, `tfoot`, `tr`, `th`, `td`, `caption`) inside a horizontally scrollable container. Anything with sorting, filtering, pagination, column visibility or row selection is a **Data Table**: TanStack Table driving these same parts (`reference/components/data-table/AI-GUIDE.md`).

| Need | Use instead |
|---|---|
| Sort / filter / paginate / select rows | Data Table (Table + `@tanstack/react-table`) |
| Rows with media, description and actions, no columns | Item + ItemGroup |
| Key/value details of one record | a description list or Item, not a 2-column table |
| Rich prose tables (Markdown) | Typography table classes (`registry/examples/typography-table.tsx`) |
| Empty result set | Empty inside a full-width `TableCell` |

Official demos: `registry/examples/table-demo.tsx` (caption + footer totals), `table-footer.tsx`, `table-actions.tsx` (row DropdownMenu); all variants in `registry/showcase/table-example.tsx`. Data-heavy usage: `registry/blocks/dashboard-01/components/data-table.tsx`.

## 4. Styling & customization

- **Container.** `Table` renders `<div data-slot="table-container" class="relative w-full overflow-x-auto">` around the `<table>`; `className` goes to the `<table>`, not the wrapper. For a bordered, rounded table wrap it yourself: `<div className="overflow-hidden rounded-md border"><Table>…</Table></div>` (the data-table demo pattern).
- **Selected rows.** `TableRow` styles `data-[state=selected]:bg-muted`; set `data-state={selected ? "selected" : undefined}` on the row. Rows also tint when they contain an open menu trigger (`has-aria-expanded:bg-muted/50`) and on hover (`hover:bg-muted/50`). Disable hover for an empty-state row with `className="hover:bg-transparent"`.
- **Checkbox columns.** `TableHead` / `TableCell` drop right padding when they contain `[role=checkbox]` (Base UI Checkbox renders that role).
- **Alignment and width.** Cells are `whitespace-nowrap`; numeric columns use `className="text-right"` (plus `tabular-nums`); fixed columns via `className="w-[100px]"` on `TableHead`. Long text: `whitespace-normal` on the cell.
- **Sticky header.** `TableHeader` with `className="sticky top-0 z-10 bg-muted"` inside a scroll container (as `dashboard-01` does). Note the built-in wrapper only scrolls horizontally; give a parent `max-h-*` and `overflow-auto` for vertical scroll.
- **Footer.** `TableFooter` is `border-t bg-muted/50 font-medium`; use `colSpan` on a cell for labels like "Total".
- **Caption.** `TableCaption` renders below the table (`caption-bottom`) in muted text; it is the accessible name of the table, keep it (use `className="sr-only"` to hide).
- **Slots.** `table-container`, `table`, `table-header`, `table-body`, `table-footer`, `table-row`, `table-head`, `table-cell`, `table-caption`; e.g. `**:data-[slot=table-cell]:first:w-8` from `TableBody`.
- **Tokens.** `--border` (row dividers), `--muted` (hover/selected/footer), `--muted-foreground` (caption), `--foreground` (headers) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/table.tsx`, demo `registry/examples/table-rtl.tsx`.

## 7. Pitfalls

- **Re-implementing sorting/pagination by hand.** Symptom: ad-hoc `useState` sort code that breaks with filters and selection. Fix: Data Table with TanStack Table v9 (`reference/components/data-table/AI-GUIDE.md`).
- **`className` expected on the scroll wrapper.** Symptom: `rounded-md border` on `Table` draws on the inner `<table>`, borders clip oddly. Fix: wrap in your own bordered `div`.
- **Radix-era row state.** Old examples style `data-[state=selected]` via Radix; here nothing sets it automatically. Fix: set `data-state="selected"` yourself (TanStack: `data-state={row.getIsSelected() && "selected"}`).
- **Row action trigger with `asChild`.** Fix: `DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="size-8" />}` plus an `sr-only` label (`registry/examples/table-actions.tsx`; the data-table demo uses the icon-xs size).
- **Clickable rows.** `<TableRow onClick>` is mouse-only. Fix: a link or button in the first cell (the row can still get a hover style).
- **Missing "no results" row.** Fix: one `TableRow` with a `TableCell` spanning all visible columns (`colSpan`) containing text or an `Empty`.
- **Wide tables in cards.** The wrapper scrolls horizontally, but a parent with `overflow-hidden` and no `min-w-0` in a flex/grid layout can still force the page wider. Fix: `min-w-0` on the flex/grid child that contains the table.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/table.json`. The actions demo also needs `button.json` and `dropdown-menu.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `cn` (table file); demos add `@base-ui/react`, `class-variance-authority`, `lucide-react`.
- [ ] Tokens `--border`, `--muted`, `--muted-foreground`, `--foreground` (`reference/theming/tokens.md`).
- [ ] No provider required. The installed file starts with `"use client"` although it uses no hooks; importing it from a Server Component simply creates a client boundary. Vite ignores the directive.
- [ ] Existing customized `components/ui/table.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
