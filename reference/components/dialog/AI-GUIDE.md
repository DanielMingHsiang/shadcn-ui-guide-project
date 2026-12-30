---
component: dialog
category: Overlay
primitive: "@base-ui/react/dialog"
related: [alert-dialog, sheet, drawer, popover]
authored: true
---

# Dialog — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/dialog.tsx`

## 1. When to use

Use **Dialog** for a focused task that needs the user's attention before they continue: an edit form, a settings panel, a share sheet, a short wizard step. It is modal by default: the page behind it is inert, focus is trapped, and Escape or an outside click closes it.

Do NOT use it when another component fits better (see `reference/guides/choosing-components.guide.md`):

| Need | Use instead |
|---|---|
| Confirm a destructive or irreversible action (must answer yes/no, outside click must not dismiss) | AlertDialog |
| Large editor or detail view anchored to the screen edge | Sheet |
| Mobile-first bottom panel with drag-to-close | Drawer |
| Small non-blocking UI attached to a trigger (filters, color picker) | Popover |
| Read-only hint on hover/focus | Tooltip / HoverCard |
| Status message the user does not have to act on | Toast |

## 2. Anatomy

From the official composition (`docs.official.md` → Composition):

```text
Dialog                      root: owns open state (no DOM)
├── DialogTrigger           button that opens it (optional if you control `open` yourself)
└── DialogContent           portal + overlay + popup; renders a corner close button by default
    ├── DialogHeader        layout wrapper (div)
    │   ├── DialogTitle       required for accessibility (labels the dialog)
    │   └── DialogDescription recommended (describes the dialog)
    ├── …your content…
    └── DialogFooter        actions row; stacks on mobile, row on sm+
        └── DialogClose     any control that closes it
```

- `DialogContent` already includes `DialogPortal` and `DialogOverlay`; do not add them yourself unless you build a custom content component.
- `DialogTitle` must always be present. If the design has no visible title, keep it and hide it with `className="sr-only"`.
- Exports are listed in `api.md`: `Dialog`, `DialogTrigger`, `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogTitle`, `DialogDescription`, `DialogClose`, `DialogPortal`, `DialogOverlay`.

## 3. Patterns

**Uncontrolled (default).** Let the trigger and close controls own the state; this is what `registry/examples/dialog-demo.tsx` does. Use it whenever nothing outside the dialog needs to know if it is open.

**Controlled.** Pass `open` and `onOpenChange` when code must open or close it (after a mutation succeeds, from a keyboard shortcut, from a table row action). Snippet: `snippets/controlled-dialog.tsx`.

```tsx
const [open, setOpen] = React.useState(false)
<Dialog open={open} onOpenChange={setOpen}>…</Dialog>
```

`onOpenChange` receives `(open, eventDetails)`; the second argument tells you why it changed (escape key, outside press, close button) if you need to treat them differently.

**Form in a dialog.** Put the `<form>` inside `DialogContent`, close the dialog only after a successful submit, and give the submit button an explicit `type="submit"`: the shadcn `Button` (Base UI) defaults to `type="button"`, unlike a plain HTML `<button>`. Use `FieldGroup` + `Field` for the inputs (see `reference/components/field/AI-GUIDE.md`). Snippet: `snippets/form-in-dialog.tsx`.

> The official `dialog-demo.tsx` wraps `<form>` around the trigger and content. Because `DialogContent` renders in a portal, the inputs are not DOM descendants of that form, so it does not submit their values. That is fine for a static demo; for real forms, put the form inside the content.

**Trigger that is not a plain button.** Base UI composes with `render`, not `asChild`:

```tsx
<DialogTrigger render={<Button variant="outline" />}>Edit profile</DialogTrigger>
```

If the rendered element is not a `<button>` (for example a link or a `span`), also pass `nativeButton={false}` (official rule: `.claude/skills/shadcn/rules/base-vs-radix.md`).

**Long content.** Cap the height and scroll only the body so the header and footer stay visible. Snippet: `snippets/scrollable-dialog.tsx`. Official variants: `registry/examples/dialog-scrollable-content.tsx` and `registry/examples/dialog-sticky-footer.tsx`.

**Open from a menu item.** Render the `Dialog` outside the `DropdownMenu`, keep `open` in state, and set it from the menu item's `onClick`. Nesting a `DialogTrigger` inside a menu item closes the menu and unmounts the trigger together with the dialog.

## 4. Styling & customization

- **Size.** The popup is `sm:max-w-sm` by default. Override it per use with `className` on `DialogContent`, e.g. `className="sm:max-w-lg"`; the official demo passes `sm:max-w-sm` explicitly.
- **Close button.** `showCloseButton={false}` on `DialogContent` hides the corner X (`registry/examples/dialog-no-close-button.tsx`). `DialogFooter` also accepts `showCloseButton` to append an outline "Close" button. Custom close control: `snippets/custom-close.tsx`, official `registry/examples/dialog-close-button.tsx`.
- **State selectors.** The popup and overlay expose `data-open` / `data-closed`; the default enter/exit animation uses `data-open:animate-in data-open:zoom-in-95 data-closed:animate-out …`. Restyle with the same selectors, e.g. `data-open:slide-in-from-bottom-4`.
- **Slots.** Every part has `data-slot` (`dialog-content`, `dialog-header`, `dialog-footer`, `dialog-title`, …). Target them from a parent with `*:data-[slot=dialog-footer]:…` instead of editing the ui file.
- **Tokens.** Colors come from `--popover` / `--popover-foreground` (popup), `--muted` (footer background) and `--ring` (focus); see `reference/theming/tokens.md`. Dark mode needs no extra classes.
- **RTL.** The installed set uses physical classes (`right-2` for the close button). For RTL apps install components with `"rtl": true` in `components.json` (see `reference/guides/rtl/index.official.md`); the RTL variant used by `registry/examples/dialog-rtl.tsx` lives in `components/ui-rtl/dialog.tsx`.

## 5. Extending

- **Wrap, don't fork.** Build domain components on top of the exported parts and keep `components/ui/dialog.tsx` identical to upstream, so a later `shadcn add dialog --diff` stays meaningful. Snippet: `snippets/confirm-dialog.tsx` (a typed `ConfirmDialog` with a pending state that blocks closing while work is in flight).
- **When to edit the ui file.** Edit it only for changes every dialog in the app must get (a different default width, a different close icon). Keep the edit small and note it at the top of the file.
- **Focus control.** `DialogContent` forwards Base UI popup props: `initialFocus` (element or ref to focus on open) and `finalFocus` (where focus returns on close). Use them for forms whose first input should be focused, or when the trigger unmounts.
- **Non-modal.** Pass `modal={false}` to `Dialog` to allow interacting with the page behind it. This is rare; a Popover or Sheet is usually the better choice.
- **Imperative handles.** `actionsRef` exposes `close()` and `unmount()` for animation-aware programmatic control. Prefer controlled `open` unless you need these.

## 6. Accessibility

- The popup gets `role="dialog"` and `aria-modal`; `DialogTitle` labels it and `DialogDescription` describes it. Missing title = unlabeled dialog.
- Focus moves into the dialog on open, is trapped while open, and returns to the trigger on close. Escape closes it.
- Icon-only close buttons need text: the built-in one renders `<span className="sr-only">Close</span>`; copy that when you build your own.
- Do not put a dialog inside a dialog unless the product truly needs it; Base UI supports nesting, but users lose context fast.

## 7. Pitfalls

- **`asChild` on triggers does nothing useful in Base UI.** Symptom: a button nested inside a button, invalid HTML, double focus rings. Fix: use the `render` prop shown in Patterns (`reference/guides/radix-habits-to-avoid.guide.md`).
- **Form wrapped around the portal.** Symptom: submit fires but the inputs are missing from `FormData` / validation never runs. Cause: `DialogContent` is portalled. Fix: move the `<form>` inside `DialogContent`.
- **Submit button does nothing.** Symptom: clicking Save neither submits nor validates. Cause: the shadcn `Button` is Base UI, which defaults to `type="button"` (`node_modules/@base-ui/react/internals/use-button/useButton.js`); plain `<button>` elements default to submit, Base UI buttons do not. Fix: `type="submit"` on the submit button (see `snippets/form-in-dialog.tsx`). Raw `<button>` elements inside the form still need `type="button"`.
- **Stale form errors after reopening.** Cause: state lives outside the dialog. Fix: reset it in `onOpenChange` when `open` becomes `false` (done in `snippets/form-in-dialog.tsx`).
- **Trigger inside a menu.** Symptom: dialog flashes and disappears. Fix: controlled dialog rendered outside the menu (Patterns → Open from a menu item).
- **Content taller than the viewport.** Symptom: the footer is cut off on small screens. Fix: a max height plus an inner scroll area (`snippets/scrollable-dialog.tsx`).
- **Using Dialog for destructive confirmations.** An outside click dismisses Dialog; AlertDialog requires an explicit choice. Use AlertDialog.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dialog.json` (the item also contains `button`). Manual fallback and npm packages: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `lucide-react` (the close icon), plus `class-variance-authority` and `cn` via Button.
- [ ] Theme tokens `--popover`, `--popover-foreground`, `--muted`, `--ring` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] `components.json` aliases point `ui` to `@/components/ui` (the installed file imports `@/components/ui/button`).
- [ ] No provider is required for Dialog. If dialogs contain tooltips, the app root needs `TooltipProvider` (both starters already include it).
- [ ] The target project's existing `components/ui/dialog.tsx` was not overwritten; the CLI skips identical files and you diff before replacing a customized one (`reference/target-project-snippet.md`).
