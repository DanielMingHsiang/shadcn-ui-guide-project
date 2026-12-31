---
component: alert-dialog
category: Overlay
primitive: "@base-ui/react/alert-dialog"
related: [dialog, sheet, popover, dropdown-menu]
authored: true
---

# Alert Dialog — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/alert-dialog.tsx`

## 1. When to use

Use **AlertDialog** when the user must explicitly answer before continuing: delete, discard unsaved changes, revoke access, sign out everywhere. Base UI forces it modal and disables pointer dismissal (in `useRenderDialogRoot`: `modal = true`, `disablePointerDismissal = true` for alert dialogs) and gives the popup `role="alertdialog"`. An outside click does nothing. Escape still closes it, which counts as Cancel.

| Need | Use instead |
|---|---|
| Edit form, settings, multi-field task | Dialog (`reference/components/dialog/AI-GUIDE.md`) |
| Large panel anchored to an edge | Sheet |
| Lightweight "are you sure?" next to the button, page stays usable | Popover with two buttons |
| Undo-able action (archive, move) | Run it at once, then show a toast with Undo. Do not confirm. |
| Inline warning that needs no answer | Alert |

Anatomy (`docs.official.md` → Composition): `AlertDialog` › `AlertDialogTrigger` + `AlertDialogContent` › `AlertDialogHeader` (`AlertDialogMedia`?, `AlertDialogTitle`, `AlertDialogDescription`) + `AlertDialogFooter` (`AlertDialogCancel`, `AlertDialogAction`). `AlertDialogContent` already renders the portal and overlay.

**Important difference from Radix:** `AlertDialogCancel` wraps Base UI `AlertDialog.Close`, so it closes the dialog. `AlertDialogAction` is a plain `Button` (see the source). It does **not** close the dialog by itself. The official demos have no handlers, so they never show this. Real actions close through controlled state. Snippet: `snippets/async-confirm.tsx`.

## 4. Styling & customization

- **Size.** `size="sm"` on `AlertDialogContent` gives a compact, centered layout with a two-column footer (`registry/examples/alert-dialog-small.tsx`, `registry/examples/alert-dialog-small-media.tsx`). The default is `max-w-xs`, widening through the attribute-qualified class `data-[size=default]:sm:max-w-sm`. A plain `sm:max-w-md` loses to that class on specificity, so widen with `className="data-[size=default]:sm:max-w-md"`.
- **Media.** Put an icon in `AlertDialogMedia`. With `size="default"` the header switches to a grid with the media on the left from `sm` up. Destructive tint, as in `registry/examples/alert-dialog-destructive.tsx`: `className="bg-destructive/10 text-destructive dark:bg-destructive/20"`.
- **Buttons.** `AlertDialogAction` takes every Button prop (`variant`, `size`, `disabled`, `onClick`). `AlertDialogCancel` takes Button `variant`/`size` (default `outline`) plus Base UI Close props. Use the destructive Button variant on the action for irreversible operations.
- **Footer.** Reversed column on mobile, so the action shows on top. `sm:flex-row sm:justify-end` with a muted, bordered band (`bg-muted/50 border-t`). It uses negative margins to bleed to the popup edge. Do not wrap it in another padded element.
- **Slots and state.** `data-slot="alert-dialog-content"` (also the `group/alert-dialog-content` used by children), `alert-dialog-header`, `-footer`, `-media`, `-title`, `-description`, `-action`, `-cancel`, `-overlay`. Animations key off `data-open` / `data-closed`.
- **Tokens.** `--popover`, `--popover-foreground`, `--muted`, `--muted-foreground`, `--foreground`, plus `--destructive` when you use the destructive variant (`reference/theming/tokens.md`).
- **RTL.** RTL variant: `components/ui-rtl/alert-dialog.tsx`, demo `registry/examples/alert-dialog-rtl.tsx`. Setup: `reference/guides/rtl/index.official.md`.

## 7. Pitfalls

- **Action click does nothing visible.** Symptom: "Delete" runs, the dialog stays open. Cause: `AlertDialogAction` is a Button, not a Close. Fix: control the dialog with `open`/`onOpenChange` and call `setOpen(false)` after the work succeeds (`snippets/async-confirm.tsx`). For a synchronous action you can instead use an `AlertDialogCancel` with your own onClick (it closes), or call `actionsRef.current.close()`.
- **Dialog closes mid-request.** Symptom: the user presses Escape while the delete is pending and the result is lost. Fix: in `onOpenChange`, ignore `false` while pending, and disable both buttons.
- **Radix `asChild` on the trigger.** Symptom: nested `<button>` elements, hydration warning. Fix: `<AlertDialogTrigger render={<Button variant="destructive" />}>Delete</AlertDialogTrigger>`. Add `nativeButton={false}` if the render target is not a `<button>` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Expecting Radix focus on Cancel.** Radix focused Cancel on open. Base UI focuses the first tabbable element. In the shipped footer that is Cancel, because it comes first in the DOM. A link inside `AlertDialogDescription` (as in `registry/examples/alert-dialog-destructive.tsx`) or a reordered footer takes focus instead. To pin focus, pass `initialFocus={cancelRef}` on `AlertDialogContent` (`reference/official-skills/migrate-radix-to-base/overlays.md`).
- **Radix dismiss callbacks.** `onEscapeKeyDown` does not exist. Use `onOpenChange(open, details)`, check `details.reason === "escape-key"`, and call `details.cancel()` to block the close.
- **Trigger inside a DropdownMenu item.** Symptom: the dialog flashes and unmounts with the menu. Fix: render the AlertDialog outside the menu and open it from the item's `onClick` with state (`reference/components/dropdown-menu/AI-GUIDE.md`).
- **Missing title.** `AlertDialogTitle` labels the `alertdialog`. Hide it with `className="sr-only"` rather than removing it (`.claude/skills/shadcn/rules/composition.md`).
- **Adding `z-50`.** Not needed: the overlay and popup already stack (`.claude/skills/shadcn/rules/styling.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/alert-dialog.json` (the item also contains `components/ui/button.tsx`). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`. Add `lucide-react` only if you use icons in `AlertDialogMedia`.
- [ ] Tokens `--popover`, `--popover-foreground`, `--muted`, `--muted-foreground`, `--destructive` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/alert-dialog.tsx` / `button.tsx` were not overwritten. The CLI skips identical files and asks before replacing a different one (default No; non-interactive runs skip it); diff before replacing (`reference/target-project-snippet.md`).
