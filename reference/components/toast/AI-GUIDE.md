---
component: toast
category: Feedback
primitive: "@base-ui/react/toast"
related: [sonner, alert, alert-dialog, progress, button]
authored: true
---

# Toast — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/toast.tsx`

## 1. When to use

Use **Toast** for a short, transient status message about something the user just did ("Saved", "Copied", "Upload failed"), optionally with one action (Undo, Retry). It is not modal, it dismisses itself (5000 ms by default), and the user can keep working.

**Toast (Base UI) vs Sonner — pick one per project.** This repo ships two toast systems:

| | `components/ui/toast.tsx` (this item) | `components/ui/sonner.tsx` (ui-only item, no doc page) |
|---|---|---|
| Engine | `@base-ui/react/toast` | `sonner` npm package (+ `next-themes` for the theme) |
| Call | `toast.add({ title, description, type, actionProps })` | `toast("…")`, `toast.success("…")`, `toast("…", { action: { label, onClick } })` |
| Import | `import { toast } from "@/components/ui/toast"` | `import { toast } from "sonner"` |
| Mount | `<Toaster />` from `@/components/ui/toast` | `<Toaster />` from `@/components/ui/sonner` |
| Official rule | Base UI projects use this (`.claude/skills/shadcn/rules/composition.md` → "Toast notifications follow the project base") | Radix / React Aria projects |

Default for a new Base UI project: **Toast**. The official form demos (`registry/examples/form-rhf-demo.tsx`, `form-tanstack-*.tsx`, `form-formisch-*.tsx`, `form-next-*.tsx`) and a few others (`registry/examples/bubble-reactions.tsx`, `registry/examples/drawer-demo.tsx`) still call sonner's `toast()`. When you copy one of them, either replace the call with `toast.add({ title, description })` (see `snippets/notify.tsx`, which reproduces the form-demo "submitted values" toast), or deliberately add sonner too (`sonner.json` from the local registry, plus its own `<Toaster />`). Never mix the two `toast` imports in one file, and never mount the sonner Toaster and expect `toast.add` to show anything (or vice versa). Note: this reference app itself mounts neither Toaster in `app/layout.tsx`.

Do NOT use Toast when another component fits better (`reference/guides/choosing-components.guide.md`):

| Need | Use instead |
|---|---|
| Message must stay visible in the page (form-level error, plan expiring) | Alert |
| User must decide before continuing (delete? discard?) | AlertDialog |
| Determinate progress the user watches (upload %) | Progress inline; toast only for start/finish |
| Error for one field | `FieldError` (see `reference/components/field/AI-GUIDE.md`) |
| Status of a streaming AI response | Marker with `role="status"` (`reference/components/message/docs.official.md`) |

## 2. Anatomy

```text
Toaster                     mount once at the app root; = ToastProvider + ToastPortal + ToastViewport + built-in list
├── ToastProvider           Base UI Provider: toastManager, timeout (5000), limit (3)
└── ToastPortal             portals to <body>
    └── ToastViewport       fixed bottom (bottom-right on sm+); role="region" aria-label="Notifications"
        └── Toast           one per toast object (toast={t}); stacked, swipe-to-dismiss
            └── ToastContent
                ├── (icon from type)   success | info | warning | error | loading (built-in list only)
                ├── ToastTitle         <h2>; renders toast.title when it has no children
                ├── ToastDescription   <p>; renders toast.description
                ├── ToastAction        Button outline sm; gets toast.actionProps; renders nothing without them
                └── ToastClose         Button ghost icon-sm with an X, aria-label="Close toast"
```

- Exports (`api.md`): `Toaster`, `Toast`, `ToastAction`, `ToastClose`, `ToastContent`, `ToastDescription`, `ToastPortal`, `ToastProvider`, `ToastTitle`, `ToastViewport`, `createToastManager`, `toast`, `useToastManager`. The icon renderer and list (`ToastIcon`, `ToastList`) are internal.
- `toast` is a global manager created at module level (`createToastManager()`), and `Toaster` uses it by default. Methods (from `@base-ui/react/toast/createToastManager.d.ts`): `add(options) → id`, `close(id?)` (no id closes all), `update(id, options)`, `promise(promise, { loading, success, error })`.
- `add` options (`ToastManagerAddOptions`): `title`, `description` (ReactNode), `type` (string), `timeout` (ms, `0` means it stays until closed), `priority` (`"low"` polite / `"high"` urgent), `actionProps` (button props), `onClose`, `onRemove`, `data` (typed custom payload), `id` (re-adding an existing id updates it in place and restarts its timer).
- The Base UI `Positioner`/`Arrow` parts (anchored toasts) are not wrapped by the installed file.

## 3. Patterns

**Mount once.** Put `<Toaster />` in the root layout, after the page content (official snippet in `docs.official.md` → Installation). `toast.tsx` starts with `"use client"`, so a Server Component layout can render it directly. Vite: render it once next to `<App />` in `main.tsx` or the root component.

**Fire and forget.** `toast.add({ title: "Event created", description: "Sunday, December 3 at 9:00 AM" })` from any client event handler (`registry/examples/toast-demo.tsx`). Status icons: `type: "success" | "info" | "warning" | "error" | "loading"` (`registry/examples/toast-types.tsx`). Description-only toasts are fine; the title is optional.

**Action (Undo).** Pass `actionProps: { children: "Undo", onClick() { …; toast.close(id) } }`. Capture the id returned by `add` (`registry/examples/toast-demo.tsx`).

**Async work.** `toast.promise(promise, { loading, success, error })`; `success` and `error` can be functions of the result or error (`registry/examples/toast-promise.tsx`). It returns the original promise, so you can still `await` it. For finer control (custom timeouts, different descriptions, retry button), drive it by hand: `add({ type: "loading", timeout: 0 })` then `update(id, { type: "success", timeout: 4000 })`. Snippet: `snippets/manual-lifecycle-toast.tsx`.

**One wrapper for the app.** Wrap `toast.add` in a small `notify` module so wording, priority and timeouts are consistent (errors `priority: "high"` and longer timeout). Snippet: `snippets/notify.tsx` (also the Base UI version of the form demos' "You submitted the following values" toast).

**After a Server Action / route handler (Next.js).** The manager lives in the browser. Return a result from the action and call `toast.add` in the client component that awaited it (in `onSubmit`, in a `useActionState` effect, etc.); you cannot call it from server code.

**Deduplicate.** Pass a fixed `id` (for example `id: "offline"`) so repeated events refresh one toast instead of stacking several.

**Hook form.** `useToastManager()` returns `{ toasts, add, close, update, promise }` for the provider it is rendered under. It only works inside a provider: either wrap the app (`<Toaster>{children}</Toaster>`; `Toaster` renders its `children` inside the provider) or just use the global `toast` object, which works everywhere, including outside React.

## 4. Styling & customization

- **Position.** The viewport is `fixed inset-x-4 bottom-4 … sm:right-4 sm:left-auto max-w-sm`. The stacking math in `Toast` assumes toasts grow upward from the bottom (`bottom-0`, `translateY(-…)`); moving the viewport to the top needs matching changes to the transforms in the ui file, not just a `top-4` class.
- **Surface.** Toasts use `bg-popover text-popover-foreground border shadow-lg rounded-2xl`; the error icon uses `text-destructive`. Restyle all toasts through the ui file or per toast type with the `data-type` attribute Base UI sets on the root, e.g. a custom list with `className="data-[type=error]:border-destructive/40"`.
- **State attributes on `Toast`** (from `ToastRootDataAttributes.d.ts`): `data-expanded` (stack expanded on hover/focus), `data-limited` (over the limit, hidden with `opacity-0`), `data-swiping`, `data-swipe-direction`, `data-starting-style`, `data-ending-style`, `data-type`. CSS variables: `--toast-index`, `--toast-offset-y`, `--toast-height`, `--toast-swipe-movement-x/-y`. The installed class list uses all of them; copy, don't rewrite, if you fork it.
- **Global behavior.** `Toaster` forwards Provider props: `timeout` (default for all toasts) and `limit` (visible count, default 3). Example: `<Toaster timeout={4000} limit={5} />`.
- **Action/close look.** `ToastAction` defaults to `render={<Button variant="outline" size="sm" />}`, `ToastClose` to a ghost `icon-sm` Button. In a custom list, pass a different `render` (still a `<button>`; otherwise also `nativeButton={false}`).
- **Tokens.** `--popover`, `--popover-foreground`, `--muted-foreground`, `--destructive`, `--ring` (`reference/theming/tokens.md`).
- **RTL.** The viewport and Toast use physical `right-*`; use `components/ui-rtl/toast.tsx` (installed with `"rtl": true`, see `reference/guides/rtl/index.official.md`).

## 5. Extending

- **Wrap, don't fork.** Domain helpers (`notify.success`, `notify.undoable`, …) on top of `toast` cover most needs: `snippets/notify.tsx`.
- **Custom markup per toast.** Build your own toaster from the exported parts (`ToastProvider` + `ToastPortal` + `ToastViewport` + `useToastManager().toasts.map(t => <Toast toast={t}>…)`) and pass typed payloads through `data`: `snippets/custom-toast-list.tsx` (avatar + link, swipe right only, `limit={2}`). Use it instead of the default `Toaster`, not alongside it in the same corner.
- **Separate channels.** `createToastManager<Data>()` gives an independent manager with its own provider (`toastManager={…}`), e.g. a chat notification channel next to the system toasts.
- **Swipe.** `swipeDirection` on `Toast` accepts one direction or an array; default `['down', 'right']`.
- **Edit the ui file** only for app-wide changes (different icons per type, a progress bar for every toast). Keep the class list for stacking intact.

## 6. Accessibility

- The viewport is a `role="region"` with `aria-live="polite"` and `aria-label="Notifications"`. Each toast root gets `role="dialog"`, or `role="alertdialog"` when `priority: "high"`; high-priority toasts are also announced through a visually hidden `role="alert"` region while focus is outside the viewport.
- F6 moves focus into the toast viewport (Base UI listens globally); Shift+Tab / F6 again returns focus to where it was. Timers pause while the pointer is over the viewport or it has keyboard focus, and while the window is blurred.
- The close button has `aria-label="Close toast"` and type icons are `aria-hidden`; meaning must therefore be in the title/description text, not the icon color.
- Reserve `priority: "high"` for errors that need attention; polite is right for confirmations.
- Do not put essential, non-repeatable information only in a toast (it disappears). Do not put long forms or multiple actions in one.

## 7. Pitfalls

- **Nothing appears.** Cause: no `Toaster` mounted, or the sonner `Toaster` is mounted while code calls `toast.add` (or the Base UI one while code calls sonner's `toast()`). Fix: mount the `Toaster` that matches the import; one system per project.
- **`toast("Saved")` throws / `toast.success is not a function`.** Cause: sonner API habit; the Base UI `toast` is a manager object. Fix: `toast.add({ title: "Saved", type: "success" })`.
- **Copied an official form demo, toast silently does nothing.** Cause: those demos import `toast` from `sonner`. Fix: swap to `toast.add` (sonner's `position` / `classNames` / `style` options have no per-toast equivalent; drop them) or install sonner deliberately.
- **`useToastManager` returns an empty list / adds go nowhere.** Cause: called outside a provider, or under a different provider than the one rendering. Fix: use the global `toast`, or render `<Toaster>{children}</Toaster>`.
- **Loading toast disappears before the work ends.** Cause: default 5000 ms timeout. Fix: `timeout: 0` on the loading toast, then `update` with a real timeout (`snippets/manual-lifecycle-toast.tsx`), or `toast.promise`.
- **Stack of identical toasts.** Cause: same event fires repeatedly. Fix: fixed `id`; re-adding updates in place.
- **Radix Toast habits** (`open` state on `<Toast.Root>`, `duration`, `label` on Provider, `asChild` on Action). Fix: Base UI toast is manager-driven; `duration` → `timeout`, `asChild` → `render`; see `reference/official-skills/migrate-radix-to-base/display-misc.md` → toast.
- **Toasts at the top look broken.** Cause: stacking transforms assume bottom anchoring. Fix: keep bottom, or adapt the transforms in a fork.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/toast.json` (also contains `button`). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `lucide-react` (type icons and X), `class-variance-authority`, `cn`.
- [ ] `<Toaster />` from `@/components/ui/toast` rendered exactly once in the root layout (Next.js `app/layout.tsx`; Vite root component). No other provider needed.
- [ ] Only if you keep sonner-based demo code: also add `sonner.json` (packages `sonner`, `next-themes`; its Toaster reads the theme via `useTheme` from next-themes) and mount `<Toaster />` from `@/components/ui/sonner`.
- [ ] Tokens `--popover`, `--popover-foreground`, `--muted-foreground`, `--destructive`, `--ring`, `--border` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] The target's existing `components/ui/toast.tsx` / `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
