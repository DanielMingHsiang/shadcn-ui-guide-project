---
component: button-group
category: Actions
primitive: none
related: [button, toggle-group, input-group, dropdown-menu, separator]
authored: true
---

# Button Group — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/button-group.tsx`

## 1. When to use

Use **ButtonGroup** to fuse related **actions** into one control: toolbar segments, a split button (main action + dropdown), pagination arrows, an input with an attached button, a select with an attached action. It is a styled `div role="group"` (no Base UI behavior; `ButtonGroupText` uses Base UI `useRender`, `ButtonGroupSeparator` wraps the shadcn Separator).

Parts: `ButtonGroup` (`orientation`: `horizontal` default | `vertical`), `ButtonGroupSeparator` (divider, vertical by default), `ButtonGroupText` (label/addon cell; supports `render`, e.g. `render={<Label htmlFor="…" />}` as in `docs.official.md`).

| Need | Use instead |
|---|---|
| Buttons that toggle a pressed/selected state (B / I / U, view switcher) | ToggleGroup (`docs.official.md` → ButtonGroup vs ToggleGroup) |
| Icon/button inside the input's border | InputGroup (`InputGroupAddon` + `InputGroupButton`) |
| Separate buttons with normal spacing (dialog footer) | Plain flex row, or nested ButtonGroups for spaced clusters |
| Tabs that switch content | Tabs |

## 4. Styling & customization

- **How joining works.** The group strips inner radii and borders from **direct children that have a `data-slot`**: `*:data-slot:rounded-r-none`, `[&>[data-slot]~[data-slot]]:rounded-l-none border-l-0`, and restores the radius on the last child. Any shadcn part (Button, Input, SelectTrigger, InputGroup, a trigger rendered as Button) qualifies; a bare `<div>` or `<span>` wrapper does not.
- **Separator.** Outline buttons already have borders; for `secondary`/`ghost`/`default` buttons add `<ButtonGroupSeparator />` between them (`registry/examples/button-group-separator.tsx`, split button `registry/examples/button-group-split.tsx`). In a vertical group use `orientation="horizontal"` on the separator.
- **Spacing between clusters.** Nest groups: a group whose direct children are groups switches to `gap-2` (`has-[>[data-slot=button-group]]:gap-2`; `registry/examples/button-group-nested.tsx`).
- **Sizes.** Set `size` on each Button, not on the group (`registry/examples/button-group-size.tsx`); `xs`/`sm` buttons switch to `rounded-lg` inside groups so radii match.
- **Inputs and selects.** A direct `<input>` child grows (`[&>input]:flex-1`); a `SelectTrigger` without a `w-*` class shrinks to `w-fit` (`registry/examples/button-group-input.tsx`, `registry/examples/button-group-select.tsx`).
- **Pill groups.** Override the radius token on the group: `className="[--radius:9999rem]"` (`registry/examples/button-group-input-group.tsx`).
- **Focus.** Focused children get `relative z-10` so the ring is not clipped by neighbors.
- **Tokens:** `--input` (separator), `--muted` (`ButtonGroupText` background), plus Button's tokens (`reference/theming/tokens.md`). `ButtonGroupSeparator` uses the `data-horizontal:` / `data-vertical:` variants from `shadcn/tailwind.css`, which the global CSS must import.
- **RTL:** radii/borders are physical (`rounded-r`, `border-l`); RTL variant `components/ui-rtl/button-group.tsx` (`registry/examples/button-group-rtl.tsx`).

## 7. Pitfalls

- **Rounded corners/double borders in the middle of the group.** Cause: a child wrapped in a plain element without `data-slot` (a `div` around a Tooltip trigger, a `span` for spacing), so the selectors skip it. Fix: render the trigger as the Button itself (`<TooltipTrigger render={<Button />}>`, `<DropdownMenuTrigger render={<Button variant="outline" />}>` as in `registry/examples/button-group-dropdown.tsx`), or put the wrapper's content in its own nested `ButtonGroup`.
- **Radix-era `<DropdownMenuTrigger asChild><Button/></DropdownMenuTrigger>`.** Fix: `render={<Button … />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Using ButtonGroup for a selected state.** Symptom: you add `aria-pressed` and active classes by hand. Fix: ToggleGroup.
- **Group not announced.** It has `role="group"` but no name. Fix: `aria-label` (or `aria-labelledby`) on `ButtonGroup`, as `docs.official.md` → Accessibility shows.
- **Separator invisible.** Cause: the global CSS lacks `@import "shadcn/tailwind.css"` (no `data-vertical:` variant), or it sits between outline buttons where borders already overlap. Fix: import the CSS; use separators only with borderless variants.
- **Vertical group still joined horizontally.** Cause: `orientation` set on children instead of the group. Fix: `orientation="vertical"` on `ButtonGroup` (`registry/examples/button-group-orientation.tsx`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/button-group.json` (contains `separator`). Add `button.json` (and `input`, `select`, `dropdown-menu`, `input-group` as used) the same way. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`.
- [ ] Global CSS imports `shadcn/tailwind.css` (custom `data-horizontal` / `data-vertical` variants) and defines `--input`, `--muted` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] The target's existing `components/ui/button-group.tsx` / `separator.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
