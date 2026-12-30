---
component: resizable
category: Navigation & layout
primitive: none
related: [sidebar, scroll-area, sheet, tabs]
authored: true
---

# Resizable — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/resizable.tsx`

## 1. When to use

Use **Resizable** for user-adjustable split layouts: editor + preview, file tree + editor + inspector, mail list + message, horizontal or vertical, nestable. It wraps **react-resizable-panels v4** (not Base UI): `ResizablePanelGroup` = `Group`, `ResizablePanel` = `Panel`, `ResizableHandle` = `Separator` (+ an optional grip via `withHandle`). Every prop of those primitives passes through.

| Need | Use instead |
|---|---|
| App navigation column with collapse / icon rail / mobile sheet | Sidebar (fixed widths, no drag) |
| Temporary side panel over the content | Sheet |
| A scrollable region with styled scrollbars | ScrollArea (put it inside a panel) |
| Switch between views instead of showing both | Tabs |

Official demos: `registry/examples/resizable-demo.tsx` (nested horizontal + vertical groups), `resizable-vertical.tsx`, `resizable-handle.tsx` (`withHandle`), `resizable-rtl.tsx`; `registry/showcase/resizable-example.tsx`. Persisted sizes and a collapsible panel toggled from a button (not in the official demos): `snippets/persisted-collapsible-layout.tsx`.

## 4. Styling & customization

- **Orientation.** orientation="horizontal" (default) or "vertical" on `ResizablePanelGroup`. In 4.28.2 the group sets `flex-direction`, `overflow: hidden` and 100% width/height as **inline styles** and marks itself `data-group` (plus `data-resizing` while dragging); only the handle carries `aria-orientation` (`horizontal` inside a vertical group), which the ui file targets with `aria-[orientation=horizontal]:…`. The v3 `data-panel-group-direction` attribute is gone.
- **Sizes.** defaultSize, minSize, maxSize, collapsedSize on `ResizablePanel` accept numbers or strings: a **number is pixels**, a unitless string is percent, or use units ("25%", "240px", "20rem"). The official demos use strings like defaultSize="50%".
- **Height.** The group's inline `height: 100%` wins over `h-*` classes on the group itself: give the **parent** a height (`h-80`, or `flex-1 min-h-0` in a flex column), or use `min-h-*` on the group, as `registry/examples/resizable-handle.tsx` does (`min-h-[200px]`). To force a size on the group, use its `style` prop (merged after the library styles).
- **Handle.** `withHandle` adds a small `bg-border` grip; the separator itself is a 1px `bg-border` line with a wider invisible hit area (`after:w-1`) and a `focus-visible:ring-ring` focus ring. Restyle with `className` on `ResizableHandle`.
- **Slots.** `data-slot="resizable-panel-group" | "resizable-panel" | "resizable-handle"`.
- **Tokens.** `--border` (line and grip), `--ring` (focus), `--background` (ring offset) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/resizable.tsx`, demo `registry/examples/resizable-rtl.tsx`.

## 7. Pitfalls

- **v3 API names.** Symptom: TypeScript errors or ignored props from older snippets. Cause: v4 renamed them (`docs.official.md` → Changelog): direction → orientation, onLayout → onLayoutChange / onLayoutChanged, `ref` on Panel → panelRef, ImperativePanelHandle → PanelImperativeHandle; persistence uses the `useDefaultLayout` hook. Fix: use the v4 names; the shadcn wrapper names are unchanged.
- **defaultSize={50} renders a 50px panel.** Cause: numbers are pixels in v4. Fix: defaultSize="50%" (or "50").
- **Group collapses to zero height.** Cause: no height on the parent. Fix: give the parent a height or use `flex-1 min-h-0` inside a flex column.
- **Persisted layout not restored / wrong panel sizes.** Cause: missing or changing panel `id`s; the saved layout is keyed by them. Fix: stable `id` on every `ResizablePanel` and the group; with conditionally rendered panels pass `panelIds` to `useDefaultLayout` (`snippets/persisted-collapsible-layout.tsx`).
- **`ReferenceError: localStorage is not defined` in Next.js.** Cause: `useDefaultLayout` defaults to `localStorage` and reads it during render, including on the server. Fix: pass a storage object that guards `typeof window` (as in the snippet), or render the group client-only. Vite SPAs are unaffected.
- **Saving on every pointer move.** onLayoutChange fires continuously while dragging; persist from onLayoutChanged (fires on release).
- **Content overflows a small panel.** Panels do not scroll by themselves. Fix: put `overflow-auto` or a `ScrollArea` with `className="h-full"` inside the panel.
- **Treating it as Base UI.** There is no `render` prop or Base UI data attribute here; compose by nesting, and look props up in `node_modules/react-resizable-panels/dist/react-resizable-panels.d.ts`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/resizable.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `react-resizable-panels` (v4; this repo pins 4.28.2 in package.json), `cn`. No `@base-ui/react` needed for this item.
- [ ] Tokens `--border`, `--ring`, `--background` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/resizable.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
