---
component: collapsible
category: Navigation & layout
primitive: "@base-ui/react/collapsible"
related: [accordion, sidebar, tabs, popover]
authored: true
---

# Collapsible — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/collapsible.tsx`

## 1. When to use

Use **Collapsible** for one region that shows and hides in place, with a trigger you design yourself: "Show details" on an order card, advanced settings, a collapsible sidebar group or submenu, a file-tree folder. The ui file is a thin unstyled wrapper (`Collapsible` = Root, `CollapsibleTrigger` = Trigger, `CollapsibleContent` = Panel).

| Need | Use instead |
|---|---|
| A list of headed sections with built-in styling and "one open at a time" | Accordion |
| Content floating over the page, anchored to the trigger | Popover |
| Switch between sibling views | Tabs |
| App navigation with expandable groups | Sidebar, with Collapsible inside it (`registry/blocks/sidebar-07/components/nav-main.tsx`) |

Official demos: `registry/examples/collapsible-demo.tsx` (controlled, icon trigger), `collapsible-basic.tsx`, `collapsible-settings.tsx` (settings panel), `collapsible-file-tree.tsx` (nested collapsibles); `registry/showcase/collapsible-example.tsx`. The ui file has no animation; `snippets/animated-collapsible.tsx` adds a height transition.

## 4. Styling & customization

- **Unstyled by design.** Put layout on `Collapsible` (`className="flex flex-col gap-2"`) and on `CollapsibleContent`; style the trigger by rendering a Button: `render={<Button variant="ghost" size="icon" />}` (`registry/examples/collapsible-demo.tsx`).
- **State selectors.** Root and Panel expose `data-open` / `data-closed`; Trigger exposes `data-panel-open` and `aria-expanded`. Name the root group and style descendants: `className="group/collapsible"` + `group-data-open/collapsible:rotate-180` on a chevron (pattern used across the sidebar blocks).
- **Height animation.** Base UI sets `--collapsible-panel-height` on the Panel and adds `data-starting-style` / `data-ending-style` during transitions: `h-(--collapsible-panel-height) overflow-hidden transition-[height] data-starting-style:h-0 data-ending-style:h-0` (`snippets/animated-collapsible.tsx`). `tw-animate-css` also ships `animate-collapsible-down` / `animate-collapsible-up`.
- **Composition instead of wrappers.** The root can render as another element: `render={<SidebarMenuItem />}` makes the collapsible the `<li>` itself; `SidebarGroupLabel render={<CollapsibleTrigger />}` makes a label the trigger (official sidebar docs).
- **Tokens.** None of its own; colors come from what you render inside.
- **RTL.** `components/ui-rtl/collapsible.tsx`, demo `registry/examples/collapsible-rtl.tsx`.

## 7. Pitfalls

- **`asChild` on the trigger.** Symptom: a button inside a button. Fix: `render={<Button … />}`; if `render` produces a non-button (`<div>`, `<a>`), add nativeButton={false} on `CollapsibleTrigger` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Extra wrappers inside lists.** Wrapping `SidebarMenuItem` in a `Collapsible` puts a `<div>` inside the `<ul>`. Fix: `<Collapsible render={<SidebarMenuItem />}>`.
- **Radix selectors / CSS vars.** `data-[state=open]`, `group-data-[state=open]` and `--radix-collapsible-content-height` never match. Fix: `data-open:`, `group-data-open/collapsible:`, `--collapsible-panel-height` (`reference/official-skills/migrate-radix-to-base/class-mapping.md`).
- **`forceMount` → `keepMounted`.** Closed content unmounts by default (inputs inside reset). Fix: `keepMounted` on `CollapsibleContent`; for find-in-page use `hiddenUntilFound`.
- **No animation after install.** Expected: the ui file adds no classes. Fix: add the height transition from `snippets/animated-collapsible.tsx`.
- **`onOpenChange` typed as a setter.** `onOpenChange(open, eventDetails)` passes a second argument; `onOpenChange={setOpen}` still works, but wrappers that forward it must accept both arguments.
- **Chevron does not rotate.** Cause: `group-data-open` without a named group on the root, or the group placed on the content. Fix: `className="group/collapsible"` on `Collapsible` and `group-data-open/collapsible:` on the icon.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/collapsible.json` (add `button.json` for Button triggers). Manual fallback: [deps.md](deps.md) (its extra files come from the official demos).
- [ ] Packages from the npm mirror: `@base-ui/react` (plus `lucide-react` for chevrons).
- [ ] `@import "shadcn/tailwind.css"` present for the `data-open` / `data-closed` variants; `tw-animate-css` only if you use its keyframes.
- [ ] No provider required.
- [ ] Existing customized `components/ui/collapsible.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
