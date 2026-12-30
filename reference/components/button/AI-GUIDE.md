---
component: button
category: Actions
primitive: "@base-ui/react/button"
related: [button-group, toggle, toggle-group, input-group, spinner, dropdown-menu]
authored: true
---

# Button — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/button.tsx`

## 1. When to use

Use **Button** for every clickable action (submit, open, delete, run) and as the `render` target of triggers (`<DialogTrigger render={<Button variant="outline" />}>`). It wraps the real Base UI `Button` primitive and exports `buttonVariants` (cva) for styling non-button elements, mainly links.

| Need | Use instead |
|---|---|
| Navigation to another page | A link styled with `buttonVariants` (`registry/examples/button-render.tsx`) |
| On/off state (bold, mute) | Toggle |
| Pick one/many from a small set | ToggleGroup |
| Several related actions side by side / split button | ButtonGroup |
| Button inside an input box | `InputGroupButton` (InputGroup) |
| Clickable card / list row | Item (with `render`) |

**Variants** (`variant`): `default` (primary), `outline`, `secondary`, `ghost`, `destructive` (tinted red, not solid), `link`. **Sizes** (`size`): `xs` h-6, `sm` h-7, `default` h-8, `lg` h-9, and square icon sizes `icon-xs` (size-6), `icon-sm` (size-7), `icon` (size-8), `icon-lg` (size-9). Demos: `registry/examples/button-size.tsx`, `registry/examples/button-icon.tsx`, showcase `registry/showcase/button-example.tsx`.

## 4. Styling & customization

- **Icons with text.** Mark the icon with `data-icon="inline-start"` or `data-icon="inline-end"`; the size variant then tightens padding on that side (`has-data-[icon=inline-start]:pl-2`). No `size-*` or `mr-2` on the icon: SVGs default to `size-4` (`size-3` in `xs`, `size-3.5` in `sm`). Official rule: `.claude/skills/shadcn/rules/icons.md`; demo `registry/examples/button-with-icon.tsx`.
- **Icon-only.** Use an `icon*` size and give the button an `aria-label` (or `sr-only` text).
- **Loading.** Render `<Spinner data-icon="inline-start" />` inside and set `disabled` (`registry/examples/button-spinner.tsx`). Reusable `PendingButton` wrapper: `snippets/link-and-pending-buttons.tsx`.
- **Rounded / pill.** `className="rounded-full"` (`registry/examples/button-rounded.tsx`). `className` is merged through `cn(buttonVariants({ variant, size, className }))`, so a conflicting Tailwind class you pass wins.
- **Links.** `<a href="/login" className={buttonVariants({ variant: "secondary", size: "sm" })}>` (`registry/examples/button-render.tsx`); Next.js: same with `next/link`'s `Link`; Vite: your router's `Link` or `<a>`. The docs say not to use `<Button render={<a />} nativeButton={false} />` for links, because Base UI then sets `role="button"` on the anchor (confirmed in `useButton`: non-native buttons get `role: 'button'`). Some official demos still do it (`registry/examples/empty-card.tsx`); prefer `buttonVariants`.
- **Other non-button elements** (`span`, `div`, or another component that does not render a `<button>`): `render={<span />}` plus `nativeButton={false}`, so Base UI adds `role="button"`, `tabIndex` and keyboard activation.
- **Disabled but focusable** (e.g. to keep a tooltip explaining why): pass `disabled` plus `focusableWhenDisabled`. Base UI then sets `aria-disabled` instead of the native `disabled` attribute (so it stays focusable) and blocks clicks itself. The variant's `disabled:opacity-50` no longer matches; add `aria-disabled:opacity-50` (or style `data-disabled`, which Base UI sets) yourself.
- **States the variants already handle:** `aria-expanded` (outline/ghost/secondary stay highlighted while their menu is open), `aria-invalid` (destructive ring), `focus-visible` ring, `disabled:opacity-50`. Inside a `ButtonGroup`, `xs`/`sm` sizes switch to `rounded-lg` (`in-data-[slot=button-group]`).
- **Cursor.** Tailwind v4 buttons use `cursor: default`; add the `@layer base` rule from `docs.official.md` → Cursor if you want a pointer.
- **Tokens:** `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--destructive`, `--border`, `--input`, `--background`, `--muted`, `--foreground`, `--ring` (`reference/theming/tokens.md`).
- **RTL:** padding uses physical `pl/pr`; RTL variant `components/ui-rtl/button.tsx` (`registry/examples/button-rtl.tsx`).

## 7. Pitfalls

- **Submit button does nothing.** Cause: Base UI `Button` renders `type="button"` by default (`useButton` returns `type: 'button'` for native buttons). Fix: `type="submit"` on the submit button (the official form demos do: `<Button type="submit" form="…">`). Conversely, other buttons in a form are safe without `type="button"`, but writing it explicitly does no harm.
- **`asChild` ignored / button nested in a button.** Radix habit. Fix: `render` on the trigger (`<DialogTrigger render={<Button />}>`), and `buttonVariants` on the element for links (`.claude/skills/shadcn/rules/base-vs-radix.md`, `reference/guides/radix-habits-to-avoid.guide.md`).
- **Console error "expected a native <button> because the nativeButton prop is true".** Cause: `render` points at a non-button without `nativeButton={false}`. Fix: add it, or for links use `buttonVariants`.
- **Console error "expected a non-<button> because nativeButton is false".** Cause: `nativeButton={false}` while still rendering a `<button>`. Fix: remove the prop.
- **Icon spacing off / icon too large.** Cause: missing `data-icon`, or `size-4 mr-2` on the icon. Fix: `data-icon="inline-start|inline-end"`, no sizing classes.
- **Expecting a solid red destructive button.** The `destructive` variant is `bg-destructive/10 text-destructive`. For solid red, add `className="bg-destructive text-white hover:bg-destructive/90"` per use or a wrapper; do not edit every variant.
- **Wrong size names** (`size="small"`, `size="icon-md"`). Only the names listed above exist.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/button.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`; `lucide-react` for icons; `spinner.json` for loading buttons.
- [ ] Tokens listed in Styling exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required. `button.tsx` has no `"use client"`; it renders in Server Components as long as you pass no event handlers there.
- [ ] Almost every other ui file imports `@/components/ui/button`; the `ui` alias in `components.json` must resolve to `@/components/ui`.
- [ ] The target's existing (often customized) `components/ui/button.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
