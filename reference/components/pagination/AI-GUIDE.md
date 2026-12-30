---
component: pagination
category: Navigation & layout
primitive: none
related: [button, table, data-table, select, breadcrumb]
authored: true
---

# Pagination — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/pagination.tsx`

## 1. When to use

Use **Pagination** for page-number navigation of a list, search results or a table: a `nav` with Previous / numbered pages / ellipsis / Next. Every link is a ghost Button rendered as an `<a>` (active page = outline variant + `aria-current="page"`). It is plain markup, holds no state and computes no page range: you supply the pages.

| Need | Use instead |
|---|---|
| Rows-per-page + prev/next for a data table | Icons-only pagination next to a Select (`registry/examples/pagination-icons-only.tsx`) or TanStack Table's own controls (`registry/blocks/dashboard-01/components/data-table.tsx`) |
| Infinite feed / "Load more" | A Button that appends, not pagination |
| Location in a hierarchy | Breadcrumb |
| Step through a short fixed sequence (onboarding) | Buttons or Tabs |

Official demos: `registry/examples/pagination-demo.tsx`, `pagination-simple.tsx` (numbers only), `pagination-icons-only.tsx`, `pagination-rtl.tsx` (translated `text`); `registry/showcase/pagination-example.tsx`. A computed page range with ellipses, client-side state and disabled edges: `snippets/data-pagination.tsx` (not in the official demos).

## 4. Styling & customization

- **Active page.** `isActive` on `PaginationLink` switches `ghost` → `outline`, sets `aria-current="page"` and `data-active`.
- **Size.** `PaginationLink` takes the Button `size` (default `icon`; Previous/Next use `default`). Wider numbers: `size="default"`.
- **Labels.** `text` on `PaginationPrevious` / `PaginationNext` replaces "Previous"/"Next" (i18n, `registry/examples/pagination-rtl.tsx`). The text is `hidden sm:block`: below `sm` only the chevron shows; the `aria-label` ("Go to previous page") stays.
- **Alignment.** `Pagination` is `mx-auto flex w-full justify-center`; align right with `className="justify-end"` or `mx-0 w-auto` inside a toolbar.
- **Spacing.** `PaginationContent` is `flex items-center gap-0.5`; override with `className="gap-1"`.
- **Slots.** `data-slot="pagination" | "pagination-content" | "pagination-item" | "pagination-link" | "pagination-ellipsis"`.
- **Tokens.** From Button: `--muted` (hover), `--border` / `--input` / `--background` (outline active page), `--ring` (focus) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/pagination.tsx` rotates the chevrons with `rtl:rotate-180`; demo `registry/examples/pagination-rtl.tsx`.

## 7. Pitfalls

- **Links not keyboard-focusable.** Symptom: Tab skips the page numbers. Cause: `PaginationLink` is an `<a>`; without `href` it is not focusable. Fix: always pass `href` (e.g. `?page=3`) and `preventDefault()` in `onClick` for client state (`snippets/data-pagination.tsx`).
- **No `disabled` on Previous/Next.** `PaginationLink` spreads props onto `<a>`, which has no disabled state, and Button's `disabled:` styles never apply. Fix: `aria-disabled`, `tabIndex={-1}` and `className="pointer-events-none opacity-50"` on the first/last page, or omit the control.
- **`asChild` / `render` for router links.** Neither is supported: `PaginationLink` hard-codes an `<a>` as the Button render target internally. Fix: for Next.js `Link`, apply the official diff to `pagination.tsx` (`docs.official.md` → Next.js); for React Router, swap `<a>` for `Link` the same way. Plain `<a href>` also works with full page loads.
- **Passing `nativeButton` or Button variants.** `variant` is chosen from `isActive`; nativeButton={false} is already set inside. Do not pass them.
- **Ellipsis is invisible to screen readers.** `PaginationEllipsis` has `aria-hidden` (its "More pages" sr-only text is hidden too). It is decorative; do not make it the only way to reach pages; keep first/last page links.
- **Page index off by one.** UI pages are 1-based; TanStack Table's `pageIndex` is 0-based. Convert at the boundary.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/pagination.json` (the item also contains `button`). Manual fallback: [deps.md](deps.md) (its `field`/`select` entries come from the icons-only demo).
- [ ] Packages from the npm mirror: `@base-ui/react` (via Button), `class-variance-authority`, `cn`, `lucide-react`.
- [ ] Tokens per `reference/theming/tokens.md` (Button's `--muted`, `--border`, `--input`, `--background`, `--ring`).
- [ ] Next.js `Link` integration is an edit to the installed ui file; Vite: React Router `Link` the same way, or keep `<a href>`.
- [ ] No provider required.
- [ ] Existing customized `components/ui/pagination.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
