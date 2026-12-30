---
component: popover
category: Overlay
primitive: "@base-ui/react/popover"
related: [dialog, hover-card, tooltip, dropdown-menu, combobox]
authored: true
---

# Popover — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/popover.tsx`

## 1. When to use

Use **Popover** for small interactive content anchored to a trigger: a filter form, quick settings (`registry/examples/popover-form.tsx`), a date picker, a share box. It is non-modal by default (Base UI Root `modal` defaults to `false`). The page stays usable, and an outside click or Escape closes it.

| Need | Use instead |
|---|---|
| Read-only hint on hover/focus | Tooltip |
| Preview a link or user on hover | HoverCard |
| A list of actions/commands | DropdownMenu (gives menu roles and arrow-key navigation) |
| Pick one value from a list | Select or Combobox (Combobox is the searchable version) |
| Task that must block the page | Dialog / AlertDialog |
| Large form or detail panel | Sheet |

Anatomy: `Popover` › `PopoverTrigger` + `PopoverContent` (portal + positioner + popup) › optional `PopoverHeader` › `PopoverTitle` + `PopoverDescription`. The installed file exports **no** `PopoverClose` and no anchor part (see Pitfalls).

## 4. Styling & customization

- **Width.** The default is `w-72`. Override per use with `className="w-64"` on `PopoverContent`; the official form demo uses this. The popup is `flex flex-col gap-2.5 p-2.5`, so direct children stack with a gap and you do not need wrapper divs.
- **Placement.** `side` (default `bottom`), `align` (default `center`), `sideOffset` (default `4`) and `alignOffset` on `PopoverContent` (`registry/examples/popover-alignments.tsx`). Base UI also accepts logical sides, e.g. `side="inline-end"`, which flips in RTL. Collision props such as `collisionPadding` live on the Base UI Positioner, and the wrapper does **not** forward them. To use them, add them to `PopoverContent` in your copy of the ui file.
- **Match trigger width.** The Positioner exposes `--anchor-width`: `className="w-(--anchor-width)"`.
- **State selectors.** The popup gets `data-open` / `data-closed`, `data-side`, `data-align`. The trigger gets `data-popup-open` while open (style an active trigger with `data-popup-open:bg-muted`).
- **Slots.** `data-slot="popover-content"`, `popover-header`, `popover-title`, `popover-description`, `popover-trigger`.
- **Tokens.** `--popover`, `--popover-foreground`, `--muted-foreground`, `--foreground` (ring color) (`reference/theming/tokens.md`).
- **Hover-open.** `openOnHover` on `PopoverTrigger` (with `delay`, default 300 ms, and `closeDelay`) opens on hover but keeps it a real interactive popover. Prefer HoverCard for pure previews.
- **RTL.** `registry/examples/popover-rtl.tsx`, `components/ui-rtl/popover.tsx`, setup in `reference/guides/rtl/index.official.md`.

Snippet `snippets/controlled-popover.tsx` covers what the demos do not: controlled `open`, closing after "Apply", and a Base UI `Popover.Close` rendered through the primitive.

## 7. Pitfalls

- **No close control exported.** Symptom: an "Apply" or "Done" button does not close the popover. Fix: control `open`/`onOpenChange` and call `setOpen(false)`. Alternatively import `Popover as PopoverPrimitive` from `@base-ui/react/popover` and render `<PopoverPrimitive.Close render={<Button />}>` inside `PopoverContent` (`snippets/controlled-popover.tsx`).
- **`modal={true}` does not trap focus.** Cause: Base UI only enables focus trapping in a modal popover when a `Popover.Close` is rendered inside the popup (PopoverRoot.d.ts). Fix: add a `PopoverPrimitive.Close` (it can be `sr-only`), or keep the default non-modal popover.
- **Radix `PopoverAnchor` / `asChild`.** No Anchor part exists. Base UI positions against the trigger, or against a Positioner `anchor` prop that this wrapper does not forward. Use `render` instead of `asChild`: `<PopoverTrigger render={<Button variant="outline" />}>`, plus `nativeButton={false}` for non-button targets (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Radix outside-click handlers.** `onInteractOutside` and `onPointerDownOutside` are gone. In `onOpenChange(open, details)`, check `details.reason` (`"outside-press"`, `"escape-key"`, `"focus-out"`, …) and call `details.cancel()` to keep it open (`reference/official-skills/migrate-radix-to-base/overlays.md`).
- **Radix `data-[state=open]` selectors.** They never match. Use `data-open:` / `data-closed:` on the popup and `data-popup-open:` on the trigger.
- **Popover used as a select.** Symptom: no arrow-key navigation or listbox semantics. Fix: Select or Combobox.
- **Manual z-index.** The Positioner is already `isolate z-50` and portalled. Do not add `z-*` classes (`.claude/skills/shadcn/rules/styling.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/popover.json` (the item has only `components/ui/popover.tsx`). Add `button.json` / `field.json` / `input.json` the same way if you build the form demo. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--popover`, `--popover-foreground`, `--muted-foreground` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/popover.tsx` was not overwritten. Diff before replacing (`reference/target-project-snippet.md`).
