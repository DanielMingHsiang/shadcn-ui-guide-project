---
component: tooltip
category: Overlay
primitive: "@base-ui/react/tooltip"
related: [hover-card, popover, button, kbd]
authored: true
---

# Tooltip — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/tooltip.tsx`

## 1. When to use

Use **Tooltip** for a short, non-essential label on hover or keyboard focus: the name of an icon button, a keyboard shortcut (`registry/examples/tooltip-keyboard.tsx`), why a control is disabled (`registry/examples/tooltip-disabled.tsx`). Text only, one line, nothing to click.

| Need | Use instead |
|---|---|
| Rich preview (avatar, stats) of a link | HoverCard |
| Anything interactive, or content touch users must reach | Popover |
| Help text for a form field | `FieldDescription` (always visible) |
| Status or error feedback | Toast / `FieldError` / Alert |

Anatomy: `TooltipProvider` (once at the app root) › … › `Tooltip` › `TooltipTrigger` + `TooltipContent` (portal + positioner + popup + arrow).

**Provider and delay.** The shadcn `TooltipProvider` defaults `delay` to `0`. The trigger computes `delay ?? provider.delay ?? 600` (`TooltipTrigger.js`). So with the provider tooltips open instantly, and without it they wait 600 ms. Base UI works without the provider (its context has a default), but the official install step adds it to the root layout (`docs.official.md` → Installation). Both starters already include it: `templates/starter-next/app/layout.tsx`, `templates/starter-vite/src/main.tsx`.

## 4. Styling & customization

- **Look.** An inverted chip: `bg-foreground text-background text-xs rounded-md px-3 py-1.5 max-w-xs`, with a rotated square arrow (`TooltipPrimitive.Arrow`) that is always rendered. A `Kbd` inside gets extra right padding through `has-data-[slot=kbd]:pr-1.5`.
- **Placement.** `side` (default `top`), `align` (default `center`), `sideOffset` (default `4`), `alignOffset` on `TooltipContent` (`registry/examples/tooltip-sides.tsx`). Logical `side="inline-end"` flips in RTL.
- **Timing.** Per trigger: `delay`, `closeDelay`, `closeOnClick` (default `true`) on `TooltipTrigger`. Globally: `delay`, `closeDelay`, `timeout` (default 400 ms; another tooltip opens instantly if the previous one closed within it) on `TooltipProvider`.
- **Behavior.** `disabled` on `Tooltip` turns it off without unmounting the trigger. `disableHoverablePopup` closes it as soon as the pointer leaves the trigger. `trackCursorAxis` (`"x"`, `"y"`, `"both"`) makes it follow the cursor. These are Root props listed in `api.md`.
- **State selectors.** `data-open` / `data-closed`, `data-side` on popup and arrow. The source also carries a legacy `data-[state=delayed-open]` class, which Base UI never sets. Ignore it.
- **Tokens.** `--foreground` and `--background` (inverted). Dark mode inverts automatically (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/tooltip-rtl.tsx`, `components/ui-rtl/tooltip.tsx`.

## 7. Pitfalls

- **Icon button has no accessible name.** Cause: the Base UI 1.10 tooltip source sets no `role="tooltip"` and no `aria-describedby`, so the tooltip text is not announced as the button's name. Fix: always give the button its own `aria-label` (or `sr-only` text), and treat the tooltip as visual only.
- **Nothing shows on phones.** Cause: hover opening is mouse-only (`mouseOnly: true` in `TooltipTrigger`). Fix: never put essential information only in a tooltip.
- **Tooltip on a disabled button never opens.** Cause: disabled buttons do not fire pointer events. Fix: render the trigger as a wrapper, `<TooltipTrigger render={<span className="inline-block w-fit" />}>`, with the disabled Button inside (official `registry/examples/tooltip-disabled.tsx`).
- **Nested buttons / `asChild`.** Symptom: `<button><button>` hydration error. Fix: `<TooltipTrigger render={<Button variant="ghost" size="icon" aria-label="Save" />}><SaveIcon /></TooltipTrigger>` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Radix `delayDuration`.** Renamed: `delay` on the trigger or the provider. Radix `skipDelayDuration` → provider `timeout`. Radix `disableHoverableContent` → root `disableHoverablePopup` (`reference/official-skills/migrate-radix-to-base/overlays.md`).
- **Interactive content inside `TooltipContent`.** Links and buttons there are unreachable for keyboard and touch users. Use a Popover.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/tooltip.json` (only `components/ui/tooltip.tsx`). Add `kbd.json` / `button.json` if used. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] **Provider:** wrap the app once in `TooltipProvider`. Next.js: in `app/layout.tsx` around `{children}`. Vite: in `src/main.tsx` around `<App />`. The file is `"use client"`, which is harmless in Vite.
- [ ] Tokens `--foreground`, `--background` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] Existing customized `components/ui/tooltip.tsx` was not overwritten. Diff first (`reference/target-project-snippet.md`).
