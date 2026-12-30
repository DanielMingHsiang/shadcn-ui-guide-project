---
component: drawer
category: Overlay
primitive: "@base-ui/react/drawer"
related: [sheet, dialog, alert-dialog, popover]
authored: true
---

# Drawer — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/drawer.tsx`

## 1. When to use

Use **Drawer** for a touch-first panel that the user can swipe away: mobile action sheets, a bottom form, an order tracker with snap points, nested step-by-step panels. It is Base UI **Drawer**, not Vaul: there is swipe-to-dismiss in the `swipeDirection`, `snapPoints`, nested stacking, and an optional swipe handle. It is modal by default.

| Need | Use instead |
|---|---|
| Desktop side panel, no gestures needed | Sheet |
| Centered focused task on desktop | Dialog. Combine both with a breakpoint (`registry/examples/drawer-dialog.tsx`, `snippets/responsive-modal.tsx`). |
| Destructive confirmation | AlertDialog |
| Small anchored content | Popover |
| Permanent navigation | Sidebar |

## 2. Anatomy

```text
Drawer                      Drawer.Root + context (modal, swipeDirection, snapPoints, showSwipeHandle)
├── DrawerTrigger           <button>; render={<Button … />}
└── DrawerContent           Portal > Backdrop (only when modal === true) > Viewport > Popup > Content
    ├── (DrawerSwipeHandle)   auto-rendered when Drawer has showSwipeHandle
    ├── DrawerHeader          p-4 pb-0; centered on the y axis, left-aligned from md
    │   ├── DrawerTitle         required
    │   └── DrawerDescription
    ├── …body…                flex-1 overflow-y-auto p-4
    └── DrawerFooter          mt-auto p-4 pt-0, column
        └── DrawerClose
```

- Exports (`api.md`): `Drawer`, `DrawerTrigger`, `DrawerClose`, `DrawerContent`, `DrawerHeader`, `DrawerFooter`, `DrawerTitle`, `DrawerDescription`, plus the low-level `DrawerPortal`, `DrawerOverlay`, `DrawerSwipeHandle`.
- **No corner close button.** Unlike Sheet and Dialog, `DrawerContent` has no X. Add a `DrawerClose` in the footer, or rely on swipe, Escape and an outside press.
- `DrawerContent` must be rendered inside `Drawer`. It reads the wrapper context and throws "useDrawer must be used within a Drawer." otherwise.
- Not wrapped: Base UI `Drawer.SwipeArea` (an invisible edge area that opens the drawer by swiping), `Drawer.Indent` / `IndentBackground`, `Drawer.Provider`, `Drawer.VirtualKeyboardProvider`. Import them from `@base-ui/react/drawer` if needed.

## 3. Patterns

**Uncontrolled.** `registry/examples/drawer-demo.tsx`: trigger plus header, body and footer.

**Direction.** `swipeDirection` on `Drawer`: `"down"` (default, bottom sheet), `"up"`, `"left"`, `"right"` (`registry/examples/drawer-sides.tsx`). This replaces Vaul's `direction` (`bottom` → `down`, `top` → `up`).

**Controlled.** `open` / `onOpenChange(open, eventDetails)`. Reasons include `"swipe"`, `"escape-key"`, `"outside-press"` and `"close-press"` (DrawerRoot.d.ts). `onOpenChangeComplete` fires after the transition.

**Snap points.** Use `snapPoints={[0.4, 1]}`: numbers 0–1 are fractions of the viewport, numbers > 1 are pixels, and strings take `px` / `rem`. Vertical drawers only. Control them with `snapPoint` + `onSnapPointChange(snapPoint, details)`, or start uncontrolled with `defaultSnapPoint`. `snapToSequentialPoints` disables velocity-based skipping. At the full point the popup gets `data-expanded`. Snippet: `snippets/controlled-snap-drawer.tsx`; official `registry/examples/drawer-snap-points.tsx`.

**Form / scrollable body.** Put the `<form>` inside `DrawerContent` and make it the flex column. Scroll only the middle with `flex-1 overflow-y-auto`, and avoid `h-full` (`docs.official.md` → Custom Sizes). Snippet: `snippets/form-in-drawer.tsx`.

**Responsive Dialog / Drawer.** A single controlled `open` shared by a Dialog on desktop and a Drawer on mobile. Snippet: `snippets/responsive-modal.tsx`. It uses `hooks/use-mobile.ts`, which is what `registry/examples/drawer-nested.tsx` uses; the official `drawer-dialog.tsx` uses a support-only `useMediaQuery`.

**Nested.** Render a second `Drawer` inside the first one's content (`registry/examples/drawer-nested.tsx`). Parents stay mounted, scale back and get `data-nested-drawer-open`.

**Non-modal.** `modal={false}` (no backdrop is rendered, and the page stays interactive) with `disablePointerDismissal` (`registry/examples/drawer-non-modal.tsx`). `modal="trap-focus"` keeps focus inside without blocking scroll or pointer. In the wrapper the backdrop renders only for `modal === true`.

**Trigger composition.** `<DrawerTrigger render={<Button variant="outline" />}>Open</DrawerTrigger>`. Add `nativeButton={false}` for non-button targets (`.claude/skills/shadcn/rules/base-vs-radix.md`).

## 4. Styling & customization

- **Size.** A vertical drawer sizes to its content, capped at `calc(100dvh - 6rem)`. Side drawers are `75%` wide, `24rem` from `sm`. Change the height with `h-*` / `max-h-*` and the width with `w-*` / `max-w-*` on `DrawerContent`. When one component switches direction, scope by axis: `className="data-[swipe-axis=y]:max-h-[50vh] data-[swipe-axis=x]:w-96"` (`docs.official.md` → Custom Sizes).
- **CSS variables** (`docs.official.md` → Styling): `--drawer-inset` floats the drawer off the edges (e.g. `className="[--drawer-inset:0.5rem]"`), `--drawer-bleed-background` fills the overshoot gap, and `--drawer-overlay-min-opacity` (set on `[data-slot=drawer-overlay]`) keeps the backdrop visible. It is `0.5` with snap points.
- **Data attributes** on the popup (`data-slot="drawer-popup"`, which carries `group/drawer-popup`): `data-swipe-direction`, `data-swipe-axis`, `data-snap-points`, `data-expanded`, `data-swiping`, `data-nested-drawer-open`. Style descendants with `group-data-[swipe-axis=y]/drawer-popup:…` or `group-data-expanded/drawer-popup:…`.
- **Swipe handle.** `showSwipeHandle` on `Drawer` (`registry/examples/drawer-swipe-handle.tsx`). It is decorative (`aria-hidden`), and its orientation follows the axis.
- **Slots.** `drawer-popup` (gets `className`), `drawer-content` (inner scroll container), `drawer-viewport`, `drawer-overlay`, `drawer-header`, `drawer-footer`, `drawer-title`, `drawer-description`, `drawer-swipe-handle`.
- **Header alignment.** Bottom and top drawers center the header text until `md`. The official responsive demo passes `className="text-left"` on `DrawerHeader` to keep it left-aligned.
- **Tokens.** `--popover`, `--popover-foreground`, `--foreground`, `--muted-foreground`, `--muted` (handle), `--border` (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/drawer-rtl.tsx`, `components/ui-rtl/drawer.tsx`. `left` / `right` are physical directions.

## 5. Extending

- **Wrap, don't fork.** `snippets/responsive-modal.tsx` is a typed `ResponsiveModal` over Dialog + Drawer. Keep `components/ui/drawer.tsx` upstream-identical. Its long class list encodes the stacking and swipe math.
- **Focus.** `initialFocus` / `finalFocus` on `DrawerContent`. Use `initialFocus={false}` to avoid popping the mobile keyboard on open (the Vaul `onOpenAutoFocus` replacement in `docs.official.md` → Migrating from Vaul).
- **Imperative close / detached triggers.** `actionsRef` (`close()`, `unmount()`), and `handle` from `Drawer.createHandle()` (import `Drawer` from `@base-ui/react/drawer`) to open one drawer from several triggers.
- **Swipe-to-open from a screen edge.** Base UI `Drawer.SwipeArea` (its `swipeDirection` defaults to the opposite of the root's). It is not wrapped by shadcn. Render it inside `Drawer` from the primitive import.

## 6. Accessibility

- `DrawerTitle` labels the popup and `DrawerDescription` describes it. Both are required by the official skill (`.claude/skills/shadcn/rules/composition.md`). Hide them with `sr-only` if the design has no visible header.
- Swipe is not the only exit: keep a visible `DrawerClose` button, because Escape and swipe are not discoverable for everyone and the drawer has no corner X.
- The swipe handle is `aria-hidden` and is not a control. Do not attach behavior to it.
- Focus moves in on open (default: first tabbable element) and returns to the trigger on close.

## 7. Pitfalls

- **Vaul props do nothing or fail type-checking.** `direction` → `swipeDirection` (`bottom` → `down`), `activeSnapPoint` / `setActiveSnapPoint` → `snapPoint` / `onSnapPointChange`, `snapToSequentialPoint` → `snapToSequentialPoints`, Vaul dismissible={false} → `disablePointerDismissal`, `onAnimationEnd` → `onOpenChangeComplete`. `handleOnly`, `repositionInputs` and `shouldScaleBackground` have no replacement (`docs.official.md` → Migrating from Vaul).
- **`asChild` on DrawerTrigger / DrawerClose.** Use `render` (official migration step 3).
- **Overlay does not cover the page on iOS Safari after scrolling.** Cause: the backdrop is `absolute` on WebKit touch devices. Fix: add `body { position: relative; }` to global CSS (`docs.official.md` → Installation).
- **Scrollable area does not scroll / content is clipped.** Cause: `h-full` on the scroll region, or a form that is not a flex column. Fix: `flex-1 overflow-y-auto` on the region and `flex min-h-0 flex-1 flex-col` on a wrapping form.
- **Snap points ignored.** Cause: a horizontal drawer (`swipeDirection` left/right). Snap points apply to vertical drawers only.
- **Vaul `data-vaul-drawer-direction` selectors.** Never match. Use `data-[swipe-direction=down]:…`.
- **No backdrop with `modal="trap-focus"`.** This is expected: the wrapper renders `DrawerOverlay` only when `modal === true`.
- **Form wrapped around `Drawer`.** It does not contain the inputs, because the content is portalled. Put the form inside `DrawerContent`.
- **"useDrawer must be used within a Drawer."** `DrawerContent` was rendered outside `Drawer`, or inside a Dialog branch of a responsive component.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/drawer.json` (only `components/ui/drawer.tsx`). Add `button.json`, plus `dialog.json` / `field.json` / `input.json` / `textarea.json` for the snippets. Manual fallback: [deps.md](deps.md).
- [ ] `hooks/use-mobile.ts` exists in the target if you use the responsive pattern. Copy it from this repo or install a block that ships it.
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn` (no `vaul`).
- [ ] Global CSS contains `body { position: relative; }` (iOS Safari overlay fix).
- [ ] Tokens `--popover`, `--popover-foreground`, `--muted`, `--muted-foreground`, `--border` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/drawer.tsx` (especially an old Vaul-based one) was not silently overwritten. Diff and migrate deliberately (`reference/target-project-snippet.md`).
