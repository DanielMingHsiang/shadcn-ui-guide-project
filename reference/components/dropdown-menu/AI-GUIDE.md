---
component: dropdown-menu
category: Overlay
primitive: "@base-ui/react/menu"
related: [context-menu, menubar, select, popover, command, alert-dialog, dialog]
authored: true
---

# Dropdown Menu — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/dropdown-menu.tsx`

## 1. When to use

Use **DropdownMenu** for a list of **actions** (or view toggles) opened from a button: row actions behind a "…" icon, an account menu behind an avatar (`registry/examples/dropdown-menu-avatar.tsx`), "View" options on a table toolbar (`registry/blocks/dashboard-01/components/data-table.tsx`). It wraps Base UI **Menu**: `role="menu"` semantics, arrow-key navigation, typeahead, submenus, checkbox and radio items.

| Need | Use instead |
|---|---|
| Choose a **value** for a form field | Select (or Combobox when searchable / many options) |
| Searchable command list, palette (⌘K) | Command |
| Same actions on right-click / long-press | ContextMenu (same item API) |
| Desktop-app File/Edit/View bar | Menubar (built on this file) |
| Form inputs, sliders, free content | Popover |
| Site navigation with rich panels | NavigationMenu |

## 2. Anatomy

```text
DropdownMenu                    Menu.Root: owns open state (no DOM)
├── DropdownMenuTrigger         <button>; render={<Button … />}
└── DropdownMenuContent         Portal > Positioner > Popup (side/align/offsets forwarded to Positioner)
    ├── DropdownMenuGroup         REQUIRED parent of DropdownMenuLabel
    │   ├── DropdownMenuLabel     Menu.GroupLabel (inset)
    │   ├── DropdownMenuItem      Menu.Item <div> (inset, variant default|destructive)
    │   │   └── DropdownMenuShortcut   <span> key hint, ml-auto
    │   └── DropdownMenuCheckboxItem   checked / onCheckedChange; check icon on the right
    ├── DropdownMenuSeparator
    ├── DropdownMenuRadioGroup    value / onValueChange (also a valid label parent)
    │   └── DropdownMenuRadioItem value
    └── DropdownMenuSub           Menu.SubmenuRoot
        ├── DropdownMenuSubTrigger   auto chevron
        └── DropdownMenuSubContent   side="right" align="start" alignOffset=-3 by default
```

- Exports (`api.md`): `DropdownMenu`, `DropdownMenuTrigger`, `DropdownMenuContent`, `DropdownMenuGroup`, `DropdownMenuLabel`, `DropdownMenuItem`, `DropdownMenuCheckboxItem`, `DropdownMenuRadioGroup`, `DropdownMenuRadioItem`, `DropdownMenuSeparator`, `DropdownMenuShortcut`, `DropdownMenuSub`, `DropdownMenuSubTrigger`, `DropdownMenuSubContent`, `DropdownMenuPortal`.
- `DropdownMenuContent` already includes the portal. `DropdownMenuPortal` is only for custom content components.
- **`DropdownMenuLabel` must be inside `DropdownMenuGroup` or `DropdownMenuRadioGroup`.** Base UI throws "MenuGroupContext is missing" otherwise (`MenuGroupContext.js`). The official skill also requires items and subs inside groups (`.claude/skills/shadcn/rules/composition.md`).
- Not wrapped: Base UI `Menu.LinkItem`, `Menu.Arrow`, `Menu.Backdrop`, `Menu.Viewport`. Use `DropdownMenuItem` with `render={<a href="…" />}` for links.

## 3. Patterns

**Uncontrolled (default).** Trigger plus content, nothing in state: `registry/examples/dropdown-menu-basic.tsx`, `registry/examples/dropdown-menu-demo.tsx`.

**Trigger.** Always compose with `render`, never wrap:

```tsx
<DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label="Row actions" />}>
  <MoreHorizontalIcon />
</DropdownMenuTrigger>
```

The trigger defaults to `nativeButton` true. Add `nativeButton={false}` if you render a non-button (`.claude/skills/shadcn/rules/base-vs-radix.md`).

**Handling a selection.** Use `onClick` on `DropdownMenuItem`; Radix `onSelect` does not exist. Items close the menu on click (`closeOnClick` default `true`). To keep the menu open, pass `closeOnClick={false}`. Checkbox and radio items do the opposite: `closeOnClick` defaults to `false` (verified in `MenuCheckboxItem.d.ts` / `MenuRadioItem.d.ts`).

**Controlled open + toggles.** `open` / `onOpenChange(open, eventDetails)`. `eventDetails.reason` is e.g. `"trigger-press"`, `"item-press"`, `"escape-key"`, `"outside-press"`. Checkbox items take `checked` + `onCheckedChange(checked, details)`, radio groups take `value` + `onValueChange(value, details)`. Snippet: `snippets/controlled-dropdown-menu.tsx`. Official: `registry/examples/dropdown-menu-checkboxes.tsx`, `registry/examples/dropdown-menu-radio-group.tsx`.

**Open a Dialog / AlertDialog from an item.** Keep the dialog **outside** the menu and drive it from state set in the item's `onClick`. Snippet: `snippets/menu-opens-dialog.tsx` (rename dialog + delete confirmation).

**Link items.** `<DropdownMenuItem render={<a href="/settings" />}>Settings</DropdownMenuItem>`. Next.js: `render={<Link href="/settings" />}` (`next/link`); Vite + React Router: `render={<Link to="/settings" />}`. Menu items default `nativeButton` to `false`, so no extra prop is needed.

**Submenus.** `DropdownMenuSub` › `DropdownMenuSubTrigger` + `DropdownMenuSubContent` (`registry/examples/dropdown-menu-submenu.tsx`). Sub triggers open on hover (`openOnHover` defaults to `true` on the submenu trigger). Escape closes only the submenu unless `closeParentOnEsc` is set on `DropdownMenuSub`.

**Rich menus.** Icons, shortcuts, groups, checkbox, radio and submenus together: `registry/examples/dropdown-menu-complex.tsx`. Every variant: `registry/showcase/dropdown-menu-example.tsx`.

## 4. Styling & customization

- **Width.** The popup is `w-(--anchor-width) min-w-32`: it matches the trigger width, but is at least 8rem wide. For an icon trigger, set a width: `className="w-40"` / `"w-56"` (cn merges and replaces the default). It is capped at `max-h-(--available-height)` and scrolls.
- **Placement.** Defaults: `side="bottom"`, `align="start"`, `sideOffset={4}`. Row and avatar menus usually want `align="end"`. Logical `side="inline-end"` flips in RTL. Collision options (`collisionPadding`, `collisionAvoidance`) exist on Base UI's Positioner but are **not** forwarded by this wrapper.
- **Destructive.** `variant="destructive"` on `DropdownMenuItem` tints text and icon with `--destructive` (`registry/examples/dropdown-menu-destructive.tsx`).
- **Inset.** `inset` on Item / Label / SubTrigger / CheckboxItem / RadioItem adds `pl-7`, aligning text-only rows with rows that have an icon.
- **Icons.** Place a lucide icon as the first child. Items size it (`[&_svg:not([class*='size-'])]:size-4`), so do not add sizing classes (`.claude/skills/shadcn/rules/icons.md`). Checkbox and radio icon variants: `registry/examples/dropdown-menu-checkboxes-icons.tsx`, `registry/examples/dropdown-menu-radio-icons.tsx`.
- **State selectors.** Item: `data-highlighted`, `data-disabled`; checkbox/radio: `data-checked` / `data-unchecked`; popup: `data-open` / `data-closed`, `data-side`; trigger: `data-popup-open`. The installed classes highlight with `focus:bg-accent` (Base UI moves real focus to the highlighted item).
- **Slots.** `data-slot="dropdown-menu-content"`, `-item`, `-label`, `-group`, `-separator`, `-shortcut`, `-sub-trigger`, `-sub-content`, `-checkbox-item`, `-radio-item`. Target them from a parent instead of editing the file.
- **Tokens.** `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--muted-foreground`, `--border`, `--destructive`, `--foreground` (ring) (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/dropdown-menu-rtl.tsx` uses `components/ui-rtl/dropdown-menu.tsx`. Setup: `reference/guides/rtl/index.official.md`.

## 5. Extending

- **Wrap, don't fork.** Build data-driven menus on the exported parts. Snippet `snippets/row-actions-menu.tsx`: a typed `RowActionsMenu` with action and link entries, icons as components, a destructive flag and shortcuts. Keep `components/ui/dropdown-menu.tsx` identical to upstream, because `menubar.tsx` imports it and inherits every edit.
- **Forward more Positioner props.** If you need `collisionPadding` or `sticky`, add them to the `Pick<…>` in `DropdownMenuContent` and pass them to `MenuPrimitive.Positioner`. That is a small, documented edit to the ui file.
- **Hover-open menus.** `openOnHover` (with `delay`, default 100 ms, and `closeDelay`) on `DropdownMenuTrigger`. Menus opened by hover are never modal (MenuRoot.d.ts).
- **Non-modal.** `modal={false}` on `DropdownMenu` keeps page scroll and outside clicks working while open. The default `true` locks scroll and blocks outside pointer interaction.
- **Imperative / detached triggers.** `actionsRef` (`close()`, `unmount()`), and `handle` from `Menu.createHandle()` (import `Menu` from `@base-ui/react/menu`) to open one menu from several triggers. Prefer controlled `open` unless you need these.
- **Keyboard tuning.** `loopFocus` (default `true`), `highlightItemOnHover` (default `true`), `orientation`, `onItemHighlighted` on the root.

## 6. Accessibility

- Base UI sets `aria-haspopup="menu"` on the trigger (`MenuRoot.js`), `role="menu"` on the popup and `role="menuitem"` on items. Arrow keys move the highlight (looping by default), typing jumps to a matching item (`label` overrides the text used), and Escape closes.
- Icon-only triggers need `aria-label` (`snippets/row-actions-menu.tsx`).
- `DropdownMenuLabel` is `aria-hidden` and labels its group through `aria-labelledby`, which is another reason it must live in a group.
- Destructive items need text, not only red color. Follow them with an AlertDialog for irreversible actions.
- Shortcuts in `DropdownMenuShortcut` are hints only. Implement the real key handler elsewhere.

## 7. Pitfalls

- **Crash: "MenuGroupContext is missing. Menu group parts must be used within <Menu.Group> or <Menu.RadioGroup>."** Cause: a `DropdownMenuLabel` directly in `DropdownMenuContent`. Fix: wrap it with the items it labels in `DropdownMenuGroup`.
- **`asChild` on the trigger.** Symptom: `<button>` inside `<button>`, hydration error, double focus ring. Fix: `render={<Button />}` (`reference/official-skills/migrate-radix-to-base/menus.md`).
- **`onSelect` never fires / `event.preventDefault()` no longer keeps the menu open.** Fix: `onClick` + `closeOnClick={false}`.
- **Checkbox items stay open (or close) unexpectedly.** Base UI checkbox and radio items default to staying open, while Radix closed them. Set `closeOnClick` explicitly if your UX needs the old behavior.
- **`checked="indeterminate"`.** Not supported: Base UI `checked` is boolean.
- **Dialog launched from an item disappears.** Cause: a `DialogTrigger` inside the menu unmounts with the popup. Fix: controlled dialog outside the menu (`snippets/menu-opens-dialog.tsx`).
- **Radix `DropdownMenuContent` props `loop`, `onCloseAutoFocus`, `onEscapeKeyDown`, `avoidCollisions`, `forceMount`.** Moved: `loopFocus` on the root; `finalFocus` on content; `onOpenChange` reasons with `eventDetails.cancel()`; Positioner `collisionAvoidance` (not forwarded); Portal `keepMounted`.
- **Radix `data-[state=open]:` / `data-[state=checked]:` selectors.** Use `data-open:` / `data-popup-open:` / `data-checked:`.
- **Using a dropdown as a form select.** Symptom: no form value, no `name`, no validation. Fix: Select / Combobox / NativeSelect.
- **Content narrower than the label text with a wide trigger, or too wide with a narrow one.** Cause: `w-(--anchor-width)`. Fix: an explicit `w-*` class on the content.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dropdown-menu.json` (only `components/ui/dropdown-menu.tsx`). Add `button.json` (trigger), and `avatar.json` / `dialog.json` / `alert-dialog.json` / `field.json` / `input.json` if you use the snippets. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react` (check and chevron icons). Add `class-variance-authority` via Button.
- [ ] Tokens `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--border`, `--muted-foreground` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required. If a trigger also has a tooltip, `TooltipProvider` at the root (both starters include it).
- [ ] Existing customized `components/ui/dropdown-menu.tsx` was not overwritten. Remember that `menubar.tsx` depends on it. Diff before replacing (`reference/target-project-snippet.md`).
