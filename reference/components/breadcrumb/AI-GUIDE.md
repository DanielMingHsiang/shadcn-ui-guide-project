---
component: breadcrumb
category: Navigation & layout
primitive: none
related: [sidebar, dropdown-menu, navigation-menu, pagination]
authored: true
---

# Breadcrumb — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/breadcrumb.tsx`

## 1. When to use

Use **Breadcrumb** to show where the current page sits in a hierarchy and link back to its ancestors: the header of a dashboard page (every `registry/blocks/sidebar-*` page puts one next to `SidebarTrigger`), docs, file browsers. It is plain markup (`nav` › `ol` › `li`); only `BreadcrumbLink` uses Base UI's `useRender` so it can render your router's link.

| Need | Use instead |
|---|---|
| Primary navigation between top-level sections | Sidebar or NavigationMenu |
| Move between pages of one list | Pagination |
| Show steps of a process | A stepper / progress, not a breadcrumb |
| Switch sibling views on the same page | Tabs |

Official demos: `registry/examples/breadcrumb-basic.tsx`, `breadcrumb-separator.tsx` (custom separator child), `breadcrumb-dropdown.tsx` (DropdownMenu in an item), `breadcrumb-ellipsis.tsx` (collapsed state), `breadcrumb-link.tsx` (router `Link` via `render`); `registry/showcase/breadcrumb-example.tsx`. A data-driven breadcrumb whose collapsed middle stays reachable through a labelled dropdown: `snippets/collapsing-breadcrumb.tsx`.

## 4. Styling & customization

- **Router links.** `BreadcrumbLink` renders `<a>`; pass `href` directly, or `render={<Link href="/docs" />}` for Next.js (next/link, `registry/examples/breadcrumb-link.tsx`). Vite + React Router: `render={<Link to="/docs" />}`.
- **Current page.** `BreadcrumbPage` is a `<span>` with `aria-current="page"`, `role="link"`, `aria-disabled="true"`, styled `text-foreground`; ancestors use `text-muted-foreground` with `hover:text-foreground`.
- **Separators.** `BreadcrumbSeparator` defaults to `ChevronRightIcon` (sized by `[&>svg]:size-3.5`); pass any child to replace it (`<BreadcrumbSeparator><SlashIcon /></BreadcrumbSeparator>`, `registry/examples/breadcrumb-separator.tsx`).
- **Responsive.** Hide ancestors on small screens with `className="hidden md:block"` on both the `BreadcrumbItem` and its following `BreadcrumbSeparator` (`registry/blocks/sidebar-07/page.tsx`).
- **Wrapping.** `BreadcrumbList` is `flex flex-wrap … gap-1.5 text-sm wrap-break-word`; for a single truncated line use `className="flex-nowrap"` and `truncate` / `max-w-*` on long items.
- **Slots.** `data-slot="breadcrumb" | "breadcrumb-list" | "breadcrumb-item" | "breadcrumb-link" | "breadcrumb-page" | "breadcrumb-separator" | "breadcrumb-ellipsis"`.
- **Tokens.** `--foreground`, `--muted-foreground` (`reference/theming/tokens.md`).
- **RTL.** The LTR chevron points the wrong way in RTL; use `components/ui-rtl/breadcrumb.tsx` (`registry/examples/breadcrumb-rtl.tsx`).

## 7. Pitfalls

- **`asChild` on `BreadcrumbLink`.** Radix-era `<BreadcrumbLink asChild><Link/></BreadcrumbLink>` nests a link in a link. Fix: `render={<Link href="…" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Current page rendered as a link.** Symptom: the last item is clickable and not announced as current. Fix: `BreadcrumbPage` for the last item, `BreadcrumbLink` only for ancestors.
- **Separator inside an item.** `BreadcrumbSeparator` is its own `<li>` (`role="presentation"`, `aria-hidden`); place it between `BreadcrumbItem`s, not inside one.
- **Collapsed crumbs unreachable.** `BreadcrumbEllipsis` is `aria-hidden` and not interactive (as in `registry/examples/breadcrumb-ellipsis.tsx`). Fix: wrap it in a `DropdownMenuTrigger` with an `aria-label` and list the hidden crumbs as menu items (`snippets/collapsing-breadcrumb.tsx`).
- **Dropdown trigger without `render`.** The official dropdown demo uses `DropdownMenuTrigger render={<button className="flex items-center gap-1" />}`; if you render a non-button (span, link), add nativeButton={false} on the trigger.
- **Next.js-only demos.** The official demos import `next/link` (hence `next` in `deps.md`). In Vite, replace it with your router's `Link` or a plain `<a href>`.
- **Breadcrumb in the header outside `SidebarProvider`.** Not a breadcrumb problem but common: if the header also holds `SidebarTrigger`, it must be inside the provider (`reference/components/sidebar/AI-GUIDE.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/breadcrumb.json` (add `dropdown-menu.json` for the dropdown/collapsing patterns). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react` (`useRender`/`mergeProps`), `cn`, `lucide-react`; `next` only if you keep the demos' `next/link`.
- [ ] Tokens `--foreground`, `--muted-foreground` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/breadcrumb.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
