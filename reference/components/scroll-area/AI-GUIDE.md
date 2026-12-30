---
component: scroll-area
category: Navigation & layout
primitive: "@base-ui/react/scroll-area"
related: [resizable, sidebar, message-scroller, carousel, table]
authored: true
---

# Scroll Area — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/scroll-area.tsx`

## 1. When to use

Use **ScrollArea** for a fixed-size region whose content overflows and should show a thin, theme-colored scrollbar instead of the native one: tag lists, side panels, dropdown-like lists, horizontal galleries, code or log output. It keeps native scrolling (wheel, touch, keyboard) and renders Base UI `Root` › `Viewport` (your children) › vertical `ScrollBar` + `Corner`.

| Need | Use instead |
|---|---|
| Chat transcript with stick-to-bottom and edge fades | MessageScroller (`components/ui/message-scroller.tsx`) |
| Whole-page scrolling | The document itself; no wrapper |
| Swipeable slides with snap and buttons | Carousel |
| App navigation column | Sidebar (`SidebarContent` already scrolls) |
| Wide data table | Table (its container already has `overflow-x-auto`) or ScrollArea with a horizontal ScrollBar |

Official demos: `registry/examples/scroll-area-demo.tsx` (vertical tag list, `h-72 w-48`), `scroll-area-horizontal-demo.tsx` (gallery with a horizontal ScrollBar), `scroll-area-rtl.tsx`; `registry/showcase/scroll-area-example.tsx`. Programmatic scrolling (follow-the-tail log, "jump to latest"): `snippets/log-viewer.tsx`.

## 4. Styling & customization

- **Size.** The root is only `relative`; it scrolls only when it is constrained: give it a height (`h-72`, `max-h-96`) or, inside flex layouts, `flex-1 min-h-0`. The Viewport is `size-full`.
- **Horizontal.** Add `<ScrollBar orientation="horizontal" />` as the last child and make the content wider than the box (`flex w-max` + `whitespace-nowrap` on the root), as in `registry/examples/scroll-area-horizontal-demo.tsx`. The vertical bar is always included by the wrapper.
- **Where className goes.** `className` / `style` / `ref` on `ScrollArea` target the Root. The Viewport has fixed classes (focus ring, `rounded-[inherit]`); reach it from the root with `*:data-[slot=scroll-area-viewport]:…`.
- **Scrollbar look.** `ScrollBar` is `w-2.5` (vertical) / `h-2.5` (horizontal) with a `bg-border` rounded thumb (`data-slot="scroll-area-thumb"`); pass `className` to `ScrollBar` for width or hover effects. Visibility is CSS-driven: the scrollbar exposes `data-hovering` and `data-scrolling`, so a hover-only bar is `opacity-0 data-hovering:opacity-100 data-scrolling:opacity-100 transition-opacity`.
- **Overflow state.** Root, Viewport and Scrollbar expose `data-has-overflow-x/-y`, `data-overflow-y-start`, `data-overflow-y-end` (and x variants) plus Viewport CSS vars `--scroll-area-overflow-y-start` / `-end`; use them for shadows or fades that appear only when there is more content. `overflowEdgeThreshold` on `ScrollArea` sets how many pixels count as "at the edge".
- **Edge fade.** The official `scroll-fade` utilities (`.claude/skills/shadcn/rules/styling.md`) work on the scrolling element itself, i.e. the Viewport, not the Root.
- **Tokens.** `--border` (thumb), `--ring` (viewport focus ring) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/scroll-area.tsx`, demo `registry/examples/scroll-area-rtl.tsx`.

## 7. Pitfalls

- **Nothing scrolls.** Cause: no height constraint, or a flex child without `min-h-0`. Fix: `h-*` / `max-h-*` on `ScrollArea`, or `flex-1 min-h-0` inside a flex column.
- **`scrollTo` on the ref does nothing.** Cause: the ref is the Root, not the scrolling Viewport. Fix: query `[data-slot="scroll-area-viewport"]` from the ref (`snippets/log-viewer.tsx`), or build your own wrapper from `@base-ui/react/scroll-area` with a ref on `ScrollArea.Viewport`.
- **`onScroll` on `ScrollArea` never fires.** Cause: scroll events happen on the Viewport and do not bubble. Fix: attach the listener to the Viewport element.
- **Radix type="always" / scrollHideDelay.** Both were dropped (`reference/official-skills/migrate-radix-to-base/consumer-props.md`, `display-misc.md`). Fix: remove them; style visibility with `data-hovering` / `data-scrolling`; keepMounted on `ScrollBar` keeps the bar in the DOM even without overflow.
- **Horizontal bar missing.** Cause: only the vertical bar is built in, or the content wraps. Fix: add the horizontal `ScrollBar` and `w-max` / `whitespace-nowrap` content.
- **Nested scroll containers.** A ScrollArea inside an element that also has `overflow-auto` produces double scrollbars. Fix: one scrolling owner per axis.
- **Next.js-only demo.** The horizontal demo uses `next/image`; in Vite use a plain `<img src="/placeholders/image.svg">` (hence `next` in `deps.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/scroll-area.json`. Manual fallback: [deps.md](deps.md) (`separator` and `next` there come from the demos).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--border`, `--ring` (`reference/theming/tokens.md`); `@import "shadcn/tailwind.css"` provides the `data-horizontal` / `data-vertical` variants the ScrollBar uses and the `scroll-fade` utilities.
- [ ] No provider required.
- [ ] Existing customized `components/ui/scroll-area.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
