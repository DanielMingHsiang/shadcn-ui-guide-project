---
component: context-menu
category: Overlay
primitive: "@base-ui/react/context-menu"
related: [dropdown-menu, menubar, alert-dialog]
authored: true
---

# Context Menu — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/context-menu.tsx`

## 1. When to use

Use **ContextMenu** for secondary, power-user actions on an object, opened by right-click or long press: rows in a file list, cards on a board, a canvas. The Base UI trigger is "an area that opens the menu on right click or long press" and renders a `<div>`. The API mirrors DropdownMenu one-to-one (`ContextMenuItem`, `…CheckboxItem`, `…RadioGroup`/`…RadioItem`, `…Sub`/`…SubTrigger`/`…SubContent`, `…Label`, `…Group`, `…Separator`, `…Shortcut`). Read `reference/components/dropdown-menu/AI-GUIDE.md` for the shared menu patterns.

| Need | Use instead |
|---|---|
| The only way to reach an action (discoverability matters) | DropdownMenu on a visible "…" button. Offer both for important actions. |
| App-level File/Edit/View commands | Menubar |
| Searchable command list | Command (palette) |
| Rich, non-menu content on right-click | Not supported well. Use a Popover from a button. |

## 4. Styling & customization

- **Trigger area.** `ContextMenuTrigger` only adds `select-none`. Give it the size and affordance yourself, e.g. `className="flex aspect-video w-full max-w-xs items-center justify-center rounded-xl border border-dashed text-sm"` (`registry/examples/context-menu-demo.tsx`). The demo swaps the hint text with `pointer-fine:` / `pointer-coarse:` ("Right click" vs "Long press").
- **Position.** The menu opens at the pointer. `ContextMenuContent` defaults are `side="right"`, `align="start"`, `alignOffset={4}`. Change them with `side` / `align` (`registry/examples/context-menu-sides.tsx`), or use `side="inline-end"` for RTL-aware placement (`docs.official.md` → RTL). `ContextMenuSubContent` defaults to `side="right"`.
- **Width.** `min-w-36` by default. Set `className="w-48"` on the content for a stable width (official demo).
- **Items.** `variant="destructive"` on `ContextMenuItem` (`registry/examples/context-menu-destructive.tsx`). `inset` aligns an item without an icon to items that have one. Use `ContextMenuShortcut` for key hints. Icons inside items are auto-sized. Do not add `size-4` (`.claude/skills/shadcn/rules/icons.md`).
- **State selectors.** Items use `data-highlighted` / `data-disabled`, checkbox and radio items use `data-checked`, the popup uses `data-open` / `data-closed` / `data-side`. The installed classes style highlight with `focus:bg-accent`.
- **Tokens.** `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--muted-foreground`, `--border`, `--destructive` (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/context-menu-rtl.tsx`, `components/ui-rtl/context-menu.tsx`.

## 7. Pitfalls

- **`ContextMenuLabel` outside a group crashes.** Symptom: runtime error "MenuGroupContext is missing. Menu group parts must be used within <Menu.Group> or <Menu.RadioGroup>." Cause: Base UI `GroupLabel` registers itself on its parent group. Fix: put every label inside `ContextMenuGroup` or `ContextMenuRadioGroup`. Keep items grouped too (`.claude/skills/shadcn/rules/composition.md`).
- **Radix modal={false} or a disabled trigger.** Neither exists. `ContextMenuRootProps` omits `modal`, and the trigger only takes `className` / `style` / `render`. To switch the menu off, use `disabled` on the `ContextMenu` root ("ignore user interaction", from Menu Root) (`reference/official-skills/migrate-radix-to-base/menus.md`).
- **`onSelect` does nothing.** Radix `onSelect` is gone. Use `onClick`. To keep the menu open after a click, pass `closeOnClick={false}` on `ContextMenuItem`. Checkbox and radio items already default `closeOnClick` to `false`.
- **Radix `textValue`.** Renamed `label` (typeahead text).
- **Opening a dialog from an item.** Symptom: the dialog closes immediately or never shows. Fix: render the Dialog/AlertDialog outside the ContextMenu, keep `open` in state, and set it from the item's `onClick` (pattern in `reference/components/dropdown-menu/AI-GUIDE.md`).
- **Long-press selects text on touch.** The trigger already applies `select-none`. Do not override it with `select-text` on the trigger itself.
- **Hidden-only actions.** Symptom: users never find "Duplicate". Fix: mirror important actions in a visible DropdownMenu.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/context-menu.json` (only `components/ui/context-menu.tsx`; it does not import other ui files). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react` (check and chevron icons).
- [ ] Tokens `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--destructive`, `--border` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/context-menu.tsx` was not overwritten. Diff first (`reference/target-project-snippet.md`).
