---
component: sidebar
category: Navigation & layout
primitive: none
related: [sheet, collapsible, dropdown-menu, tooltip, breadcrumb, navigation-menu, resizable]
authored: true
---

# Sidebar — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/sidebar.tsx`

## 1. When to use

Use **Sidebar** for the persistent app-level navigation column of a dashboard, admin, docs or mail-style app: one per layout, wrapping the whole page in `SidebarProvider`. It brings desktop collapse (offcanvas or icon rail), a mobile Sheet, a Ctrl/Cmd+B shortcut, a persisted-state cookie and themed menu parts. It has no Base UI root primitive; the parts are plain markup plus `useRender`/`mergeProps` (for `render`), and it composes Sheet, Tooltip, Button, Input, Separator and Skeleton.

| Need | Use instead |
|---|---|
| Top-of-page site navigation with hover dropdown panels (marketing site) | NavigationMenu |
| A side panel the user opens for one task (filters, details, edit form) | Sheet |
| User-resizable split panes (editor + preview) | Resizable |
| Switch between views inside one page section | Tabs |
| Show the current location in a hierarchy | Breadcrumb (put it in the `SidebarInset` header) |
| Expand/collapse a single region that is not app navigation | Collapsible / Accordion |

## 2. Anatomy

Official composition (`docs.official.md` → Composition), annotated with what each part renders (`components/ui/sidebar.tsx`):

```text
SidebarProvider             context + <div data-slot="sidebar-wrapper"> (flex, min-h-svh); sets --sidebar-width / --sidebar-width-icon
├── Sidebar                 desktop: fixed h-svh column (hidden below md); mobile: Sheet; collapsible="none": plain div
│   ├── SidebarHeader       div, p-2 (team switcher, search via SidebarInput)
│   ├── SidebarContent      div, the only scrolling region (overflow-auto, no-scrollbar)
│   │   └── SidebarGroup    div section
│   │       ├── SidebarGroupLabel    div (render-able; hidden in icon mode)
│   │       ├── SidebarGroupAction   button (render-able; hidden in icon mode)
│   │       └── SidebarGroupContent  div
│   │           └── SidebarMenu        ul
│   │               └── SidebarMenuItem  li (group/menu-item)
│   │                   ├── SidebarMenuButton   button by default (render-able), isActive, tooltip, size, variant
│   │                   ├── SidebarMenuAction   button absolutely positioned on the right (showOnHover)
│   │                   ├── SidebarMenuBadge    div, pointer-events-none
│   │                   └── SidebarMenuSub      ul (hidden in icon mode)
│   │                       └── SidebarMenuSubItem  li
│   │                           └── SidebarMenuSubButton  <a> by default (render-able), isActive, size sm|md
│   ├── SidebarFooter       div, p-2 (user menu)
│   └── SidebarRail         thin edge button that toggles (tabIndex -1)
├── SidebarInset            <main>; required for variant="inset", recommended always
└── SidebarTrigger          ghost icon Button calling toggleSidebar (usually inside SidebarInset's header)
```

- Also exported: `SidebarInput`, `SidebarSeparator`, `SidebarMenuSkeleton`, `useSidebar` (full list in `api.md`).
- `useSidebar()` returns `state` (`"expanded" | "collapsed"`), `open`, `setOpen`, `openMobile`, `setOpenMobile`, `isMobile`, `toggleSidebar`; it throws outside `SidebarProvider`.
- **`hooks/use-mobile.ts` is a hard dependency.** `useIsMobile()` uses `matchMedia` with a 768px breakpoint (`MOBILE_BREAKPOINT`), returns `false` until mounted, and decides whether `Sidebar` renders the desktop column or the mobile Sheet. The `sidebar` registry item ships it to `hooks/use-mobile.ts`; the `@/hooks` alias must resolve.

## 3. Patterns

**App shell (layout).** `SidebarProvider` › `AppSidebar` + `SidebarInset` › header (`SidebarTrigger` + `Separator` + `Breadcrumb`) › page. In Next.js put it in `app/layout.tsx` or a route-group layout; in Vite, in the root route component. Snippet: `snippets/app-shell.tsx`; official `registry/blocks/sidebar-07/page.tsx`.

**Collapsible modes** (`collapsible` on `Sidebar`; verified in source):

| Mode | Desktop collapsed | Notes |
|---|---|---|
| `offcanvas` (default) | slides fully off-screen (gap width 0) | Pair with a `SidebarTrigger` in the main header, or the user cannot reopen it except via Ctrl/Cmd+B or `SidebarRail` |
| `icon` | shrinks to `--sidebar-width-icon` (3rem) | Labels, group labels, group actions, menu actions, badges and submenus are hidden; set `tooltip` on every `SidebarMenuButton` (tooltips show only while collapsed and not on mobile) |
| `none` | never collapses; renders a static `div` with no mobile Sheet | For sidebars embedded in other UI: dialog (`registry/blocks/sidebar-13/`), popover (`registry/blocks/sidebar-10/components/nav-actions.tsx`), a secondary right column (`registry/blocks/sidebar-15/components/sidebar-right.tsx`) |

The wrapper exposes state as attributes: `data-state="expanded|collapsed"`, `data-collapsible` (the mode, set **only while collapsed**), `data-variant`, `data-side`. Style children with `group-data-[collapsible=icon]:hidden` (official Styling section).

**Variants and side.** `variant="sidebar"` (default, bordered column), `"floating"` (rounded, ring, shadow; `registry/blocks/sidebar-04/`), `"inset"` (main area becomes a rounded card on a `bg-sidebar` page; needs `SidebarInset`; `registry/blocks/sidebar-08/`). `side="right"` mirrors it (`registry/blocks/sidebar-14/`).

**Links and active state.** `SidebarMenuButton` composes with `render`: `render={<a href="/inbox" />}` or your router link (Next.js `render={<Link href="/inbox" />}` from next/link; Vite + React Router: `render={<NavLink to="/inbox" />}`). Mark the current route with `isActive` (sets `data-active`). `SidebarMenuSubButton` is already an `<a>`: pass `href` directly. Snippet: `snippets/app-shell.tsx`.

**Controlled.** `open` + `onOpenChange` on `SidebarProvider` control the **desktop** state only; mobile has its own `openMobile` / `setOpenMobile` from `useSidebar()`. Snippet: `snippets/controlled-sidebar.tsx` (custom trigger, focus-mode collapse, closing the mobile sheet after a selection); official `registry/examples/sidebar-controlled.tsx`.

**Persisted state.** Every `setOpen` writes the cookie `sidebar_state` (value `true` or `false`, path `/`, 7 days), but nothing reads it back. Next.js App Router (`cookies()` is async in this Next version):

```tsx
// app/layout.tsx (server component)
import { cookies } from "next/headers"
const defaultOpen = (await cookies()).get("sidebar_state")?.value !== "false"
<SidebarProvider defaultOpen={defaultOpen}>…</SidebarProvider>
```

Vite: read `document.cookie` (or your own localStorage key) before the first render and pass `defaultOpen`.

**Collapsible groups and submenus.** Wrap in `Collapsible`; compose instead of nesting: `<Collapsible render={<SidebarMenuItem />}>` and `<CollapsibleTrigger render={<SidebarMenuButton tooltip="Docs" />}>`; rotate the chevron with `group-data-open/collapsible:rotate-90`. For a group: `<SidebarGroupLabel render={<CollapsibleTrigger />}>` (official docs → SidebarGroup; `registry/examples/sidebar-group-collapsible.tsx`). Snippet: `snippets/nav-tree.tsx`; official `registry/examples/sidebar-menu-collapsible.tsx`, `registry/blocks/sidebar-07/components/nav-main.tsx`.

**Row actions and menus.** `DropdownMenuTrigger render={<SidebarMenuAction showOnHover />}` for "more" menus; `DropdownMenuTrigger render={<SidebarMenuButton size="lg" />}` for team switchers and user menus. Use `isMobile` to flip `side` of the menu content (`isMobile ? "bottom" : "right"`). Official: `registry/blocks/sidebar-07/components/nav-projects.tsx`, `team-switcher.tsx`, `nav-user.tsx`; `registry/examples/sidebar-menu-action.tsx`, `sidebar-menu-badge.tsx`.

**Loading.** `SidebarMenuSkeleton` (`showIcon` optional) inside `SidebarMenuItem` as a `Suspense` fallback: `registry/examples/sidebar-rsc.tsx`.

**Blocks catalogue** (`registry/blocks/sidebar-*`; most install `app-sidebar.tsx` into `components/` + helpers + `app/sidebar-NN/page.tsx`):

| Block | What it demonstrates |
|---|---|
| sidebar-01 | Version switcher + search (`SidebarInput`), flat grouped links, rail |
| sidebar-02 | Same, groups collapsible via `SidebarGroupLabel render={<CollapsibleTrigger />}` |
| sidebar-03 | Always-open submenus (`SidebarMenuSub`) |
| sidebar-04 | `variant="floating"`, `--sidebar-width: 19rem`, submenus |
| sidebar-05 | Collapsible submenus + search |
| sidebar-06 | Submenus as dropdown menus + opt-in card in the footer |
| sidebar-07 | `collapsible="icon"` reference app: team switcher, collapsible nav, project actions, user footer |
| sidebar-08 | `variant="inset"` + secondary nav at the bottom |
| sidebar-09 | Nested sidebars: icon rail + mail list (`collapsible="icon"` outer, two `collapsible="none"` inner, `--sidebar-width: 350px`, `setOpen` on click) |
| sidebar-10 | Notion-style: favorites, workspaces, badges, a `collapsible="none"` sidebar inside a Popover |
| sidebar-11 | Recursive file tree with Collapsible |
| sidebar-12 | Calendar app: date picker + calendar list + user |
| sidebar-13 | Sidebar inside a settings Dialog (`collapsible="none"`, `SidebarProvider className="items-start"`) |
| sidebar-14 | `side="right"` table of contents |
| sidebar-15 | Left + right sidebars; right one `collapsible="none"`, sticky, `lg:flex` |
| sidebar-16 | Sticky site header above the sidebar (`SidebarProvider className="flex flex-col"`, sidebar offset by `--header-height`) |

Full app example: `registry/blocks/dashboard-01/`.

## 4. Styling & customization

- **Width.** Per layout: `style={{ "--sidebar-width": "20rem" } as React.CSSProperties}` on `SidebarProvider` (`registry/blocks/sidebar-04/page.tsx`). Icon-rail width: `--sidebar-width-icon`. Globally: edit `SIDEBAR_WIDTH` / `SIDEBAR_WIDTH_MOBILE` / `SIDEBAR_WIDTH_ICON` in the ui file.
- **Mobile width.** The installed source sets `--sidebar-width` inline on the mobile `SheetContent` from `SIDEBAR_WIDTH_MOBILE` (18rem); the `--sidebar-width-mobile` variable mentioned in the official docs is not read by this source. Change the constant.
- **State selectors.** `group-data-[collapsible=icon]:…` (icon mode), `group-data-[state=collapsed]:…`, `group-data-[variant=floating]:…`, `group-data-[side=right]:…` from inside `Sidebar`; `peer-data-[state=collapsed]:…` / `peer-data-[variant=inset]:…` on siblings after it; `group-has-data-[collapsible=icon]/sidebar-wrapper:h-12` to shrink the header in icon mode (`registry/blocks/sidebar-07/page.tsx`).
- **Active and size states.** Menu buttons expose `data-active` (presence) and `data-size`; style siblings with `peer-data-active/menu-button:…` and `peer-data-[size=lg]/menu-button:…`.
- **Button look.** `variant="outline"` and `size="sm" | "lg"` on `SidebarMenuButton` (`sidebarMenuButtonVariants` in `api.md`); `size="lg"` is the two-line team/user row.
- **Slots.** Parts carry `data-slot` (`sidebar-wrapper`, `sidebar`, `sidebar-container`, `sidebar-inner`, `sidebar-menu-button`, …) and `data-sidebar`; the blocks target the inner panel with `*:data-[sidebar=sidebar]:flex-row` (`registry/blocks/sidebar-09/components/app-sidebar.tsx`).
- **Tokens.** Dedicated set: `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring` (official docs → Theming; `reference/theming/tokens.md`), plus `--background` for `SidebarInset`. Re-theme the sidebar alone by overriding these on `SidebarProvider` or in `.dark`.
- **Icons.** Do not size icons inside `Sidebar*` parts; the parts set `[&_svg]:size-4` (`.claude/skills/shadcn/rules/icons.md`).
- **RTL.** Use `dir="rtl"` and `side="right"` on `Sidebar` with the RTL set `components/ui-rtl/sidebar.tsx` (`registry/examples/sidebar-rtl.tsx`; `reference/guides/rtl/index.official.md`). The installed LTR file's trigger icon lacks the `rtl:rotate-180` from the official changelog.

## 5. Extending

- **Wrap, don't fork.** Build `AppSidebar`, `NavMain`, `NavProjects`, `NavUser`, `TeamSwitcher` in `components/` (the block convention) and keep `components/ui/sidebar.tsx` upstream. Snippet: `snippets/nav-tree.tsx` (typed, data-driven `NavMain` with collapsible submenus and a `NavProjects` with row menus).
- **Router integration.** Derive `isActive` from the router in the wrapper (`usePathname()` in Next.js, `useLocation()` in React Router); keep the nav data as a typed array.
- **Custom triggers.** Any element under the provider can call `toggleSidebar()` from `useSidebar()`; `SidebarTrigger` forwards Button props and still calls your `onClick` before toggling.
- **Second sidebar.** A right-hand detail column that should not collapse with the main one: a second `Sidebar collapsible="none"` inside the same provider (`registry/blocks/sidebar-15/`). Two independently collapsing sidebars need two `SidebarProvider`s.
- **Edit the ui file only** for app-wide changes: widths, breakpoint (keep `hooks/use-mobile.ts` and the `md:` classes in sync), the shortcut key (`SIDEBAR_KEYBOARD_SHORTCUT`), or the cookie name.

## 6. Accessibility

- Put links inside `SidebarMenuButton render={<a … />}` so they are real links; buttons for actions only. Mark the current page with `isActive` and also add `aria-current="page"` on the link if your router does not.
- Icon-only rows (icon mode) rely on `tooltip` for a visible label; keep the text in a `<span>` inside the button so it remains the accessible name even when visually clipped.
- `SidebarTrigger` has the sr-only text "Toggle Sidebar"; `SidebarRail` has `aria-label` but is `tabIndex={-1}` (mouse only), so a keyboard path (trigger or shortcut) must exist.
- `SidebarMenuAction` / `SidebarGroupAction` are icon buttons: add an sr-only label (`<span className="sr-only">More</span>`), as the official demos do.
- The mobile Sheet includes an sr-only `SheetTitle` "Sidebar" and handles focus trap and Escape.
- Ctrl/Cmd+B is captured on `window` with `preventDefault()`; document it, and change it if your app has a rich-text editor.

## 7. Pitfalls

- **`useSidebar must be used within a SidebarProvider`.** Cause: `Sidebar`, `SidebarTrigger` or `useSidebar` rendered outside the provider (e.g. the trigger in a header placed above the provider). Fix: the provider wraps the whole layout, header included (`registry/blocks/sidebar-16/page.tsx`).
- **Cannot resolve `@/hooks/use-mobile`.** Cause: ui file copied by hand without the hook, or no `@/hooks` alias. Fix: install via the registry item or copy `hooks/use-mobile.ts`; add the `hooks` alias to `components.json`.
- **`asChild` on menu buttons.** Radix-era `<SidebarMenuButton asChild><a/></SidebarMenuButton>` renders a button wrapping a link. Fix: `render={<a href="…" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`). When a Base UI trigger (CollapsibleTrigger, DropdownMenuTrigger) renders a `SidebarMenuButton` that itself renders an `<a>`, add nativeButton={false} on that trigger.
- **Radix state selectors.** `data-[state=open]` / `data-[active=true]` never match: Base UI and `useRender` emit presence attributes (`data-open`, `data-active=""`). Fix: `group-data-open/collapsible:…`, `peer-data-active/menu-button:…` (`reference/official-skills/migrate-radix-to-base/class-mapping.md`). The official Styling example `peer-data-[active=true]/menu-button` is Radix-era and does not match this source.
- **Collapsed offcanvas sidebar cannot be reopened.** Cause: no `SidebarTrigger` outside the sidebar. Fix: put the trigger in the `SidebarInset` header.
- **Content hidden under the sidebar / page does not shift.** Cause: main content not a sibling after `Sidebar` inside the provider, or missing `SidebarInset` with `variant="inset"`. The desktop gap element only reserves space inside the provider's flex row. Fix: `SidebarProvider` › `Sidebar` + `SidebarInset`.
- **Header above the sidebar gets covered.** Cause: the desktop column is `fixed inset-y-0 h-svh`. Fix: offset it with className on `Sidebar` (`top-(--header-height) h-[calc(100svh-var(--header-height))]!`, `registry/blocks/sidebar-16/components/app-sidebar.tsx`).
- **className/style on `Sidebar` ignored on mobile.** Cause: on mobile the rest props go to the `Sheet` root and `SheetContent` uses fixed classes. Fix: style children, or edit the ui file if the mobile panel itself must change.
- **Mobile sheet stays open after navigating.** Cause: client-side navigation does not close it. Fix: `setOpenMobile(false)` on select (`snippets/controlled-sidebar.tsx`).
- **Tooltips never show.** Cause: expected on an expanded sidebar or on mobile; by design they show only in collapsed icon mode. Also needs `tooltip` on the button.
- **Sidebar embedded in a dialog or card fills the viewport.** Cause: wrapper `min-h-svh`, container `h-svh`. Fix: `collapsible="none"` plus className on the provider (`registry/blocks/sidebar-13/components/settings-dialog.tsx`).
- **Ctrl+B in an editor toggles the sidebar instead of bold.** Cause: global keydown listener. Fix: change `SIDEBAR_KEYBOARD_SHORTCUT` or guard the handler for editable targets in the ui file.
- **Two blocks overwrite each other.** Most sidebar blocks write `app-sidebar.tsx` into `components/`, plus shared names like `nav-main.tsx` and `nav-user.tsx`. Fix: install one block, rename its files, then the next; in non-interactive runs (typical for agents) the CLI skips a different existing file, so the second block silently keeps the first one's `app-sidebar.tsx`; in a terminal it asks (default No).
- **Block avatars 404.** Blocks reference `/avatars/shadcn.jpg`, which does not exist offline. Fix: `/placeholders/avatar.svg` or your own asset.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/sidebar.json` (the item also contains `hooks/use-mobile.ts`, `button`, `input`, `separator`, `sheet`, `skeleton`, `tooltip`). A full layout instead: `…/r/sidebar-07.json` (any `sidebar-01` … `sidebar-16`). Manual fallback: [deps.md](deps.md).
- [ ] For the patterns above also add `collapsible.json`, `dropdown-menu.json`, `breadcrumb.json` (and `avatar.json` for user menus) the same way.
- [ ] Blocks: the CLI rewrites `@/registry/blocks/sidebar-NN/components/...` imports to `@/components/...` on install (verified offline with `sidebar-07` in both starters); `app/sidebar-NN/page.tsx` is a Next.js App Router page; in Vite move its JSX into a route component.
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react` (from `deps.md`; `sonner` there comes from the official demos only).
- [ ] Tokens `--sidebar`, `--sidebar-foreground`, `--sidebar-primary`, `--sidebar-primary-foreground`, `--sidebar-accent`, `--sidebar-accent-foreground`, `--sidebar-border`, `--sidebar-ring` in `:root` and `.dark`, and the matching `--color-sidebar*` entries in `@theme inline` (`reference/theming/tokens.md`). The `no-scrollbar` utility used by `SidebarContent` comes from `@import "shadcn/tailwind.css"`.
- [ ] `components.json` aliases resolve `@/components/ui` and `@/hooks`.
- [ ] Provider: `SidebarProvider` around the layout (required). Tooltips work without `TooltipProvider`, but the starters already wrap the app in it.
- [ ] The target project's existing `components/ui/sidebar.tsx`, `hooks/use-mobile.ts` and `app-sidebar.tsx` (in `components/`) were not overwritten; diff before replacing customized files (`reference/target-project-snippet.md`).
