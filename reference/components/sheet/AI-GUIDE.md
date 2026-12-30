---
component: sheet
category: Overlay
primitive: "@base-ui/react/dialog"
related: [dialog, drawer, sidebar, alert-dialog, popover]
authored: true
---

# Sheet — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/sheet.tsx`

## 1. When to use

Use **Sheet** for a panel that slides in from a screen edge and complements the page: record details opened from a list, a filter panel, an edit form too long for a dialog, a mobile nav menu. It is a Base UI **Dialog** positioned at an edge. It is modal by default: focus is trapped, the page behind is inert, and Escape or an outside click closes it. The mobile `Sidebar` uses it (`components/ui/sidebar.tsx`).

| Need | Use instead |
|---|---|
| Short focused task in the center of the screen | Dialog |
| Destructive yes/no confirmation | AlertDialog |
| Mobile bottom panel with swipe-to-dismiss, snap points | Drawer |
| Persistent app navigation | Sidebar (it renders a Sheet on mobile by itself) |
| Small anchored UI that should not block the page | Popover |

## 2. Anatomy

From `docs.official.md` → Composition:

```text
Sheet                       Dialog.Root: open state (no DOM)
├── SheetTrigger            <button>; render={<Button … />}
└── SheetContent            portal + backdrop + popup (side: top | right | bottom | left, default right)
    ├── SheetHeader         div, p-4
    │   ├── SheetTitle        required (labels the dialog)
    │   └── SheetDescription  recommended
    ├── …body…              you add padding: px-4 (header/footer carry their own p-4)
    ├── SheetFooter         div, mt-auto p-4, column layout
    │   └── SheetClose      closes; render={<Button variant="outline" />}
    └── (corner close button, rendered by SheetContent unless showCloseButton={false})
```

- Exports (`api.md`): `Sheet`, `SheetTrigger`, `SheetClose`, `SheetContent`, `SheetHeader`, `SheetFooter`, `SheetTitle`, `SheetDescription`. Unlike Dialog, **`SheetPortal` and `SheetOverlay` are not exported**. They exist only inside `SheetContent`.
- `SheetContent` is a flex column with `gap-4`. Because the footer has `mt-auto`, it sticks to the bottom of left/right sheets.

## 3. Patterns

**Uncontrolled with a trigger.** `registry/examples/sheet-demo.tsx`: trigger, header, a `grid flex-1 auto-rows-min gap-6 px-4` body, and a footer with Save + `SheetClose`.

**Controlled from data.** One Sheet for the whole list, opened by setting the selected record and `open`. No `SheetTrigger` is needed. Snippet: `snippets/controlled-sheet.tsx`. `onOpenChange` receives `(open, eventDetails)`; `eventDetails.reason` is `"escape-key"`, `"outside-press"`, `"close-press"`, … and `eventDetails.cancel()` vetoes the change.

**Form in a sheet.** Put the `<form>` **inside** `SheetContent` (it is portalled), make the form the flex column (`flex min-h-0 flex-1 flex-col`), and let only the middle region scroll (`min-h-0 flex-1 overflow-y-auto px-4`). Snippet: `snippets/form-in-sheet.tsx`. The official demo has a `type="submit"` button but no form, so it submits nothing.

**Sides.** `side` on `SheetContent`: `registry/examples/sheet-side.tsx`. Top and bottom sheets are `h-auto`. Cap them with `className="data-[side=bottom]:max-h-[50vh]"` and give the body `overflow-y-auto`, as that demo does.

**Trigger composition.** `<SheetTrigger render={<Button variant="outline" />}>Open</SheetTrigger>`. Add `nativeButton={false}` if the render target is not a `<button>` (`.claude/skills/shadcn/rules/base-vs-radix.md`).

**Open from a menu item.** Render the Sheet outside the DropdownMenu and open it from the item's `onClick` (same pattern as `reference/components/dropdown-menu/snippets/menu-opens-dialog.tsx`).

## 4. Styling & customization

- **Width / height.** Left and right sheets are `w-3/4` with `data-[side=right]:sm:max-w-sm` / `data-[side=left]:sm:max-w-sm`. Because those classes are attribute-qualified, **override with the same variant**: `className="data-[side=right]:sm:max-w-lg"`. A plain `sm:max-w-lg` loses on specificity. For a fixed width, use `w-(--my-width)` (the mobile Sidebar sets `w-(--sidebar-width)`).
- **Close button.** Built in at `absolute top-3 right-3` (ghost `icon-sm` Button with sr-only "Close"). Hide it with `showCloseButton={false}` (`registry/examples/sheet-no-close-button.tsx`) and then provide a `SheetClose` yourself.
- **Animation.** Base UI transition attributes are used, not keyframes: `data-starting-style` / `data-ending-style` translate the panel by 2.5rem and fade it, with `transition duration-200`. Restyle with the same attributes, e.g. `data-[side=right]:data-starting-style:translate-x-full data-[side=right]:data-ending-style:translate-x-full` for a full slide (same variant chain as the source, so cn replaces the default).
- **Backdrop.** `bg-black/10` plus `backdrop-blur-xs` where supported. It is not exported, so change it in the ui file or with a global `[data-slot=sheet-overlay]` rule.
- **Slots.** `data-slot="sheet-content"` (carries `data-side`), `sheet-header`, `sheet-footer`, `sheet-title`, `sheet-description`, `sheet-close`, `sheet-overlay`.
- **Tokens.** `--popover`, `--popover-foreground` (panel), `--foreground` (title), `--muted-foreground` (description), `--border` (edge) (`reference/theming/tokens.md`).
- **RTL.** `left` / `right` are physical. For RTL apps, install with `"rtl": true` (`reference/guides/rtl/index.official.md`); variant `components/ui-rtl/sheet.tsx`, demo `registry/examples/sheet-rtl.tsx`.

## 5. Extending

- **Wrap, don't fork.** Domain components on the exported parts. Snippet: `snippets/filter-sheet.tsx`, a typed `FilterSheet` that keeps a draft copy, commits on Apply, and shows the active count on the trigger.
- **Focus.** `initialFocus` / `finalFocus` on `SheetContent` (Base UI Popup props): focus the first field of an edit form, or send focus somewhere sensible when the row that opened the sheet is removed.
- **Dismissal.** `disablePointerDismissal` on `Sheet` stops outside clicks from closing it (Escape still works). Use it for sheets with unsaved input. To guard unsaved changes, check `eventDetails.reason` in `onOpenChange` and call `eventDetails.cancel()`.
- **Non-modal panel.** `modal={false}` lets the user interact with the page. `modal="trap-focus"` traps focus without scroll lock or outside-pointer blocking (DialogRoot.d.ts). Consider a resizable layout pane instead if the panel is permanent.
- **Animation-aware control.** `onOpenChangeComplete(open)` fires after the exit transition, which is the right moment to clear the selected record. `actionsRef` exposes `close()` / `unmount()`.
- **Edit the ui file** only for app-wide changes (overlay color, default width). Keep the diff small and noted.

## 6. Accessibility

- The popup is a Base UI dialog: `SheetTitle` labels it and `SheetDescription` describes it. A sheet without a title is unlabeled. Hide the header with `className="sr-only"` if the design has none, as the mobile Sidebar does (`.claude/skills/shadcn/rules/composition.md`).
- Focus moves into the sheet on open, is trapped while modal, and returns on close. Escape closes it.
- The built-in close button has `sr-only` text. Copy that when you build your own icon-only close.
- For a navigation sheet, put a `<nav aria-label="Main">` inside and close the sheet when a link is chosen (controlled `open`).

## 7. Pitfalls

- **Width override has no effect.** Cause: `data-[side=right]:sm:max-w-sm` beats a plain `sm:max-w-*`. Fix: use the `data-[side=…]:` variant (see Styling).
- **`asChild` on SheetTrigger / SheetClose.** Symptom: nested buttons, hydration warnings. Fix: `render` (`reference/official-skills/migrate-radix-to-base/overlays.md`).
- **Form wrapped around the Sheet.** Symptom: submit has no field values. Cause: `SheetContent` is portalled. Fix: form inside the content (`snippets/form-in-sheet.tsx`).
- **Cancel submits the form.** Fix: `type="button"` on non-submit buttons, including `SheetClose` rendered as a Button.
- **Body content touches the edges or footer floats mid-panel.** Cause: only header and footer have padding, and the footer relies on `mt-auto` in a flex column. Fix: add `px-4` to the body, and do not wrap the header, body and footer in an extra non-flex div.
- **Whole panel scrolls, header scrolls away.** Fix: `min-h-0 flex-1 overflow-y-auto` on the body only.
- **Importing `SheetPortal` / `SheetOverlay` (Radix-era or Dialog habit).** They are not exported. Use `SheetContent`, or copy the pattern from `components/ui/dialog.tsx` if you need custom content.
- **Radix `onInteractOutside` / `onEscapeKeyDown` / `onOpenAutoFocus`.** Gone. Use `onOpenChange` reasons with `eventDetails.cancel()`, `disablePointerDismissal`, and `initialFocus={false}`.
- **Radix `data-[state=open]:` animations.** Never match. Use `data-open` / `data-closed` or `data-starting-style` / `data-ending-style`.
- **Using Sheet as a mobile bottom drawer.** It has no swipe-to-close or snap points. Use Drawer.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/sheet.json` (ships `components/ui/sheet.tsx` and `components/ui/button.tsx`). Add `field.json`, `input.json`, `textarea.json`, `checkbox.json`, `badge.json` for the snippets. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react` (close icon).
- [ ] Tokens `--popover`, `--popover-foreground`, `--foreground`, `--muted-foreground`, `--border` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] `components.json` aliases map `ui` to `@/components/ui` (the sheet imports `@/components/ui/button`).
- [ ] No provider required. Tooltips inside the sheet need `TooltipProvider` at the root (both starters include it).
- [ ] Existing customized `components/ui/sheet.tsx` / `button.tsx` were not overwritten. Diff first (`reference/target-project-snippet.md`).
