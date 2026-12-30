---
component: navigation-menu
category: Navigation & layout
primitive: "@base-ui/react/navigation-menu"
related: [menubar, dropdown-menu, sidebar, sheet, breadcrumb]
authored: true
---

# Navigation Menu — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/navigation-menu.tsx`

## 1. When to use

Use **NavigationMenu** for a horizontal site header with top-level links and hover/click panels of links ("Getting started", "Components", "Docs"): marketing sites and docs sites. Panels open on hover (50 ms `delay`, 50 ms `closeDelay`) or click, one at a time, inside a single shared popup that animates between sizes. The root automatically renders that popup (`NavigationMenuPositioner`: Portal › Positioner › Popup › Viewport); each `NavigationMenuContent` is moved into it when its item is active.

| Need | Use instead |
|---|---|
| App navigation column (dashboard) | Sidebar |
| Actions menu on a button (Edit, Delete) | DropdownMenu |
| Desktop-app command bar (File / Edit / View) | Menubar |
| Mobile navigation | Sheet or Drawer with a link list (the demo hides items below `md`) |
| Location in a hierarchy | Breadcrumb |

Official demo: `registry/examples/navigation-menu-demo.tsx` (a `w-96` list panel, a responsive grid of `ListItem` links, a list with icons, a plain top-level link with `navigationMenuTriggerStyle()`); `registry/examples/navigation-menu-rtl.tsx`; all variants `registry/showcase/navigation-menu-example.tsx`.

## 4. Styling & customization

- **Structure.** `NavigationMenu` › `NavigationMenuList` › `NavigationMenuItem` › either `NavigationMenuTrigger` + `NavigationMenuContent` (a panel) or a single `NavigationMenuLink` (a plain link).
- **Top-level plain link.** Give it the trigger look: `<NavigationMenuLink render={<Link href="/docs" />} className={navigationMenuTriggerStyle()}>` (official docs → Link Component). `navigationMenuTriggerStyle` is an exported cva.
- **Panel width.** The popup sizes itself to the active content (`--popup-width` / `--popup-height`); set an explicit width on the content's inner element (`<ul className="grid w-[400px] gap-2 md:w-[500px] md:grid-cols-2">`, as in the demo).
- **Alignment.** `align` on `NavigationMenu` (default `start`) is forwarded to the positioner; side `bottom` with `sideOffset` 8 are set in the ui file.
- **Active page.** `active` on `NavigationMenuLink` sets `aria-current="page"` and `data-active` (styled `bg-muted/50`).
- **State selectors.** Trigger: `data-popup-open` (chevron rotates via `group-data-popup-open/navigation-menu-trigger:rotate-180`); content: `data-starting-style` / `data-ending-style` and `data-activation-direction` for the slide between panels; popup: `data-starting-style:scale-90`.
- **Close on navigate.** For client-side routing, `closeOnClick` on links closes the panel after a click (default `false`).
- **Vertical.** `orientation="vertical"` on the root sets the menu orientation; the ui file has no vertical layout classes, add them yourself.
- **Tokens.** `--popover`, `--popover-foreground` (popup), `--muted` (hover / open), `--foreground` (ring), `--ring` (focus), `--border` (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/navigation-menu.tsx`, demo `registry/examples/navigation-menu-rtl.tsx`.

## 7. Pitfalls

- **`asChild` on links.** Radix-era `<NavigationMenuLink asChild><Link/></NavigationMenuLink>` nests anchors. Fix: `render={<Link href="…" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`). Vite + React Router: `render={<Link to="…" />}`.
- **Radix props.** `delayDuration` / `skipDelayDuration` / `viewport` do not exist. Fix: `delay` (50 ms default, was 200 in Radix) and `closeDelay`; the viewport is always the shared positioned popup (`reference/official-skills/migrate-radix-to-base/consumer-props.md`, `menus.md`).
- **Radix CSS vars and selectors.** `--radix-navigation-menu-viewport-width/height`, `data-[state=open]` do not exist here (the `data-[motion=…]` classes left in the ui file never match: Base UI content emits `data-activation-direction` instead). Fix: `--positioner-width/height`, `--popup-width/height`, `data-popup-open`, `data-starting-style` / `data-ending-style` (`reference/official-skills/migrate-radix-to-base/class-mapping.md`).
- **`NavigationMenuIndicator` does nothing useful.** It wraps Base UI's `NavigationMenu.Icon` (the trigger's "opens a menu" icon) and its classes use Radix `data-[state=visible|hidden]`. Do not add it to the list; the trigger already renders a chevron.
- **Rendering a `NavigationMenuPositioner` yourself.** The root already renders one; a second creates a duplicate popup. Pass positioning through `align` or edit the ui file.
- **Panel too narrow / content wraps oddly.** Cause: no width on the panel content. Fix: explicit `w-[…]` on the inner `ul`.
- **Menu unusable on phones.** Hover panels do not suit touch-only small screens. Fix: hide the menu below `md` and offer a Sheet / Drawer nav (the demo hides the wide item with `hidden md:flex`).
- **Panel stays open after client-side navigation.** Fix: `closeOnClick` on the links, or control `value` (`null` = closed) with `onValueChange`.
- **Next.js-only demo.** The demo imports `next/link` (hence `next` in `deps.md`); in Vite use your router's `Link` or `<a href>`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/navigation-menu.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; `next` only for the demo's `next/link`.
- [ ] Tokens `--popover`, `--popover-foreground`, `--muted`, `--ring`, `--border` (`reference/theming/tokens.md`); `tw-animate-css` and `shadcn/tailwind.css` imported (animation classes and `data-open` variants).
- [ ] No provider required.
- [ ] Existing customized `components/ui/navigation-menu.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
