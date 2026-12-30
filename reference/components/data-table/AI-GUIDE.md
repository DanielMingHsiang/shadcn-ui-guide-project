---
component: data-table
category: Data display
primitive: none
related: [table, checkbox, dropdown-menu, input, button, select, pagination, empty, badge, skeleton]
authored: true
---

# Data Table — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: no ui file; built from `components/ui/table.tsx` + `@tanstack/react-table`

## 1. When to use

A **Data Table** is a recipe, not a component: the `Table` parts render the markup and **TanStack Table** (`@tanstack/react-table` **9.0.0** in this repo, with `@tanstack/table-core` 9.0.0) provides headless sorting, filtering, pagination, column visibility and row selection. Use it for record lists users manipulate: payments, users, orders, tasks. You write a `DataTable` component once per app (or per table family) and pass columns + data.

TanStack Table v9 differs from the v8 code most examples on the internet use: features are opt-in through `tableFeatures()`, the hook is `useTable`, and rendering uses `<table.FlexRender />`. Offline docs for the installed version ship inside the package: `node_modules/@tanstack/react-table/skills/*/SKILL.md` (getting-started, table-state, migrate-v8-to-v9, …) and `node_modules/@tanstack/table-core/skills/*/SKILL.md` (sorting, column-filtering, pagination, row-selection, column-visibility, …).

| Need | Use instead |
|---|---|
| Static rows, no interaction (invoice lines, comparison) | Table alone (`reference/components/table/AI-GUIDE.md`) |
| A list of rich rows without columns | Item + ItemGroup |
| Page navigation links for server-rendered pages | Pagination |
| Big spreadsheet-like editing, virtualized 10k+ rows | Data Table + `@tanstack/react-virtual` (not installed; see the vendor with-tanstack-virtual skill) |

Official sources: `registry/examples/data-table-demo.tsx` (full payments demo: select, sort, filter, visibility, actions, pagination), `registry/examples/data-table-rtl.tsx`; step-by-step guide in `docs.official.md`; production layout in `registry/blocks/dashboard-01/components/data-table.tsx` (drag-to-reorder rows with dnd-kit, Tabs views, Drawer row viewer with a chart, rows-per-page Select, first/last page buttons, inline editable cells).

## 2. Anatomy

```text
data-table-features.ts   tableFeatures({...features, row models, filterFns, sortFns})  → typeof features
columns.tsx ("use client") createColumnHelper<typeof features, TData>() → helper.columns([...])
  ├── helper.display({ id: "select" })   Checkbox header/cell (row selection)
  ├── helper.accessor("field", {...})    header (string | fn) + cell renderer
  └── helper.display({ id: "actions" })  DropdownMenu per row (row.original)
data-table.tsx ("use client") useTable({ features, data, columns, state, on*Change })
  ├── toolbar            Input filter (column.setFilterValue) + DropdownMenu column toggle
  ├── Table              TableHeader › TableRow › TableHead › <table.FlexRender header />
  │                      TableBody › TableRow[data-state] › TableCell › <table.FlexRender cell />
  │                      empty row: one TableCell spanning all visible columns
  └── footer             selection count + Previous/Next (table.previousPage / nextPage)
page.tsx (server or client) fetches data → <DataTable columns={columns} data={data} />
```

- Registered features decide which APIs exist. In the official setup: `columnFilteringFeature`, `columnVisibilityFeature`, `rowPaginationFeature`, `rowSelectionFeature`, `rowSortingFeature`, plus `filteredRowModel: createFilteredRowModel()`, `paginatedRowModel: createPaginatedRowModel()`, `sortedRowModel: createSortedRowModel()`, `filterFns: { includesString: filterFn_includesString }`, `sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text }`. The core row model is automatic.
- ui parts used (from `api.md`): Table family, `Button`, `Checkbox` (`checked`, `indeterminate`, `onCheckedChange`), `DropdownMenu` (+ `DropdownMenuCheckboxItem` for column toggles), `Input`.

## 3. Patterns

**Reusable shell.** One generic `DataTable<TData>` typed with the shared features (`ColumnDef<typeof features, TData>[]`), a `DataTableColumnHeader` for sortable headers, an Empty row for zero results, selection count and pager. Snippet: `snippets/reusable-data-table.tsx` (default export renders an invoices demo). This is the official "Reusable Components" idea (`docs.official.md`) written for v9.

**Sorting.** Controlled `sorting` state + `onSortingChange`; header button calls `column.toggleSorting(column.getIsSorted() === "asc")`. Requires `rowSortingFeature` + `sortedRowModel` and the sort functions your columns resolve to.

**Filtering.** `table.getColumn("email")?.getFilterValue()` / `setFilterValue(value)` on an `Input`; requires `columnFilteringFeature` + `filteredRowModel` + the filterFn (`includesString`). Coerce the value: `(… as string) ?? ""` keeps the input controlled.

**Column visibility.** `table.getAllColumns().filter((c) => c.getCanHide())` mapped to `DropdownMenuCheckboxItem` with `checked={column.getIsVisible()}` and `onCheckedChange={(v) => column.toggleVisibility(!!v)}`. Mark utility columns `enableHiding: false`. `dashboard-01` additionally filters on `typeof column.accessorFn !== "undefined"`.

**Row selection.** Display column with a header Checkbox (`checked={table.getIsAllPageRowsSelected()}`, `indeterminate={table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected()}`) and per-row Checkbox (`row.getIsSelected()`, `row.toggleSelected`). Pass `data-state={row.getIsSelected() && "selected"}` to `TableRow` for the `bg-muted` highlight. Use `getRowId` so selection survives re-sorting and refetches.

**Controlled pagination + rows per page.** `pagination` state with `onPaginationChange`, `table.setPageSize`, `table.setPageIndex`, `table.getPageCount()`; rows-per-page with a Base UI Select that has `items`. Snippet: `snippets/controlled-pagination.tsx` (also bulk-selection bar). Official equivalent: the footer of `registry/blocks/dashboard-01/components/data-table.tsx`.

**Server-side data.** Register `rowPaginationFeature` / `rowSortingFeature` without the client row models, set `manualPagination`, `manualSorting`, and `rowCount`; refetch when state changes and reset to page 0 on sort. Snippet: `snippets/server-side-table.tsx` (Skeleton rows while loading, `aria-sort` on headers).

**Row actions.** A display column whose cell renders a `DropdownMenu`; trigger `render={<Button variant="ghost" size="icon-xs" />}` with an `sr-only` label, items in `DropdownMenuGroup`, data via `row.original` (`registry/examples/data-table-demo.tsx`). To open a Dialog from an action, keep the Dialog outside the menu and control it with state (`reference/components/dialog/AI-GUIDE.md` → Open from a menu item).

**Dashboard block.** `registry/blocks/dashboard-01/` composes the table with dnd-kit (`DndContext` + `SortableContext`, a `DragHandle` cell and a `DraggableRow` that uses the standalone `FlexRender` import because it renders outside the component owning `table`), a Drawer cell viewer, inline `Input` cells inside per-row forms, and toasts via `sonner`.

## 4. Styling & customization

- **Frame.** Wrap `Table` in `<div className="overflow-hidden rounded-md border">` (the `Table` container itself only scrolls horizontally).
- **Header.** Sticky, muted header: `TableHeader className="sticky top-0 z-10 bg-muted"` inside a scroll parent (dashboard-01). Sort buttons: `Button variant="ghost" size="sm"` with `className="-ml-2"` so labels align with cell text; icons with `data-icon="inline-end"`.
- **Numbers.** Right-align header and cell (`text-right`), `tabular-nums`, format with `Intl.NumberFormat` in the cell renderer.
- **Status cells.** Badge variants (`secondary`, `outline`, `destructive`) instead of raw colors (`.claude/skills/shadcn/rules/styling.md`).
- **Column widths.** Classes inside the cell (`<div className="w-32">`) or slot selectors from `TableBody` (`**:data-[slot=table-cell]:first:w-8` in dashboard-01).
- **Selected / open rows.** `data-state="selected"` → `bg-muted`; a row whose actions menu is open gets `bg-muted/50` via `has-aria-expanded:`.
- **Toolbar spacing.** Use `flex items-center gap-2` (the official demo still uses `space-x-2`, which the styling rule replaces with `gap-*`).
- **Tokens.** `--border`, `--muted`, `--muted-foreground`, `--foreground`, `--ring`, `--primary` (checkbox), `--destructive` (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/data-table-rtl.tsx` with the `components/ui-rtl/*` parts.

## 5. Extending

- **Shared features module.** Export `features` and `type AppTableFeatures = typeof features` from one module; type `ColumnDef`, `Column`, `Row`, `Table` with it (`snippets/reusable-data-table.tsx`). Add a feature in one place (e.g. `columnPinningFeature`) and every table gains its API.
- **Domain wrappers.** `InvoicesTable`, `OrdersTable` (fetching + columns) on top of the generic shell; keep `components/ui/table.tsx` unmodified. Snippet: `snippets/server-side-table.tsx`.
- **Faceted filters / global search.** Register `columnFacetingFeature` + `createFacetedRowModel()` (and the faceted unique values slot) or `globalFilteringFeature`; read the vendor skills `column-faceting` and `global-filtering` in `node_modules/@tanstack/table-core/skills/`.
- **App-wide hook.** `createTableHook()` (exported by `@tanstack/react-table`) builds `useAppTable` / `createAppColumnHelper` with shared features and registered cell components; use it when many tables share setup (vendor skill `create-table-hook`).
- **Render performance.** `useTable(options, selector)` narrows which state re-renders the component; `table.Subscribe` re-renders a subtree only (vendor skill `table-state`).
- **v8 code you cannot rewrite yet.** `@tanstack/react-table/legacy` exports `useLegacyTable`, `getCoreRowModel`, `getSortedRowModel`, `getPaginationRowModel`, … as a bridge; migrate with the vendor skill `migrate-v8-to-v9`.

## 6. Accessibility

- Every checkbox needs `aria-label` ("Select all", "Select row …"); icon-only buttons (row menu, pager arrows, drag handle) need `sr-only` text, as in the demos.
- Sortable headers: a real `Button` in the `TableHead`, plus `aria-sort="ascending" | "descending"` on the `th` while sorted (not set by the official demo; added in `snippets/server-side-table.tsx`).
- Filter inputs need an accessible name (`aria-label` or a `Label`): the official demo only has a placeholder.
- Keep `TableCaption` (or `aria-label` on `Table`) to name the table; announce loading with `aria-busy` on the table.
- Drag-to-reorder (dashboard-01) registers dnd-kit's `KeyboardSensor`, so rows can be moved by keyboard; keep it if you copy the pattern.
- Inline-editable cells in dashboard-01 pair each `Input` with an `sr-only` `Label`.

## 7. Pitfalls

- **v8 API copied from memory.** Symptom: `useReactTable` / `getCoreRowModel` not exported, TypeScript errors on `getPaginationRowModel` options. Cause: v9 is installed. Fix: `useTable({ features, data, columns })`, row models as feature slots (`docs.official.md` → Set up Table Features; vendor skill `migrate-v8-to-v9`).
- **API "does not exist".** Symptom: `row.getVisibleCells` / `table.getColumn(...).setFilterValue` / `table.previousPage` missing in types. Cause: the owning feature is not registered (`getVisibleCells` comes from `columnVisibilityFeature`). Fix: register the feature, or use core APIs (`row.getAllCells()`) as `snippets/controlled-pagination.tsx` does.
- **Filter or sort functions missing.** Register `filterFns` / `sortFns` in `tableFeatures()`; v9 tree-shakes the built-ins (`docs.official.md`). dashboard-01 omits them because it has no filter/sort UI.
- **Unstable inputs.** Symptom: infinite re-renders or models recomputing every render. Cause: `features`, `columns` or a `data ?? []` fallback created inside the component. Fix: module-scope `features`/`columns`, `useMemo` for derived columns, a module-level `EMPTY` array.
- **Controlled slice frozen.** Passing `state: { sorting }` without `onSortingChange` locks that slice. Fix: always pair them.
- **Destructured row/column methods.** v9 methods live on prototypes; `const { getValue } = row` loses `this`. Fix: call `row.getValue("x")`.
- **Manual mode not slicing.** With `manualPagination` the table trusts `data` as the current page; pass `rowCount` (or `pageCount`) or Next never disables.
- **Page index jumps back to 0** after data changes. Cause: `autoResetPageIndex`. Fix: set it to `false` when the page must persist.
- **Empty row width.** `colSpan={columns.length}` overcounts when columns are hidden. Fix: `table.getVisibleLeafColumns().length`.
- **Radix habits in cells.** `DropdownMenuTrigger asChild` → `render={<Button … />}`; `Checkbox checked="indeterminate"` → `indeterminate` prop; `onCheckedChange` receives `(checked, eventDetails)` (`reference/guides/radix-habits-to-avoid.guide.md`).
- **Select in the pager without `items`.** Symptom: the trigger shows the raw value or nothing. Fix: pass `items` to `Select`; guard `onValueChange` against `null` (`.claude/skills/shadcn/rules/base-vs-radix.md` → Select).
- **Menu items outside a group.** Wrap `DropdownMenuItem`s in `DropdownMenuGroup` (`.claude/skills/shadcn/rules/composition.md`); the docs snippet in `docs.official.md` omits it, the demo file does not.
- **Columns defined in a Server Component.** Cell and header renderers are functions with handlers. Fix: keep columns in a `"use client"` module, as the official file layout does. In Vite there is no server/client split; ignore the directive.

## 8. Offline integration checklist

- [ ] Install the parts (no `data-table` registry item exists): `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/table.json http://127.0.0.1:4319/r/button.json http://127.0.0.1:4319/r/checkbox.json http://127.0.0.1:4319/r/dropdown-menu.json http://127.0.0.1:4319/r/input.json`; for the snippets also `select.json`, `label.json`, `empty.json`, `badge.json`, `skeleton.json`. Manual fallback: [deps.md](deps.md).
- [ ] Full dashboard instead: `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dashboard-01.json` (adds the block components under the target's components folder, `hooks/use-mobile.ts`, the page and its data.json, and the sidebar/chart/drawer/tabs/select ui files). The CLI rewrites the block's `@/registry/blocks/dashboard-01/components/*` imports to your components alias (verified offline with `login-03` and `sidebar-07` in both starters, `npm run verify` → starters).
- [ ] Packages from the npm mirror: `@tanstack/react-table` (9.0.0 here; check the target's major before copying v9 code), `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; dashboard-01 adds `@dnd-kit/core`, `@dnd-kit/modifiers`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `recharts`, `sonner`, `zod`.
- [ ] Tokens `--border`, `--muted`, `--muted-foreground`, `--foreground`, `--ring`, `--primary`, `--destructive` (`reference/theming/tokens.md`); dashboard-01 also needs the `--sidebar-*` and `--chart-*` tokens.
- [ ] Providers: none for the table. dashboard-01 needs `SidebarProvider` (in its page) and a mounted sonner `Toaster` for its toasts.
- [ ] Existing customized `components/ui/table.tsx` (and other parts) in the target were not overwritten (diff first; `reference/target-project-snippet.md`).
