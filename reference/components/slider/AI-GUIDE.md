---
component: slider
category: Form
primitive: "@base-ui/react/slider"
related: [field, input, progress, label]
authored: true
---

# Slider — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/slider.tsx`

## 1. When to use

Use **Slider** to pick an approximate number, or a range, inside known bounds where dragging feels natural: volume, opacity, price range, temperature. It wraps Base UI `Slider.Root › Control › Track › Indicator` and renders one `Slider.Thumb` (with a nested `<input type="range">`) per value.

| Need | Use instead |
|---|---|
| Exact number the user types (quantity, age, amount) | Input (type number) |
| Read-only progress or a measurement | Progress |
| Choice among a few named levels (Low / Medium / High) | ToggleGroup or RadioGroup |

Official demos: `registry/examples/slider-demo.tsx` (single), `-range.tsx` (two thumbs), `-multiple.tsx` (three), `-vertical.tsx`, `-controlled.tsx` (with Label and live value), `-disabled.tsx`; `registry/showcase/slider-example.tsx`.

Snippet: `snippets/labeled-slider.tsx` — Field + label wired through `aria-labelledby`, value readout, `onValueCommitted` for save-on-release.

## 4. Styling & customization

- **Thumbs follow the value array.** The wrapper counts thumbs from `value` or `defaultValue` when it is an array, otherwise falls back to `[min, max]` (two thumbs). Always pass arrays: `defaultValue={[50]}` (one), `[25, 75]` (range). All `registry/examples/slider-*.tsx` demos do; `registry/showcase/slider-example.tsx` uses a scalar and therefore renders two thumbs (verified on the site).
- **Bounds and steps:** `min` (0), `max` (100), `step` (1), `largeStep` (10, Page Up/Down and Shift+Arrow), `minStepsBetweenValues` for ranges, `thumbCollisionBehavior` (`push` default, `swap`, `none`) (Base UI `SliderRoot.d.ts`).
- **Thumb alignment:** the wrapper sets `thumbAlignment="edge"` (thumb stays inside the track at min/max); you can override it because props are spread after it.
- **Orientation:** `orientation="vertical"` needs a height on the slider (`className="h-40"`; the control defaults to `min-h-40`) (official `slider-vertical.tsx`).
- **Width:** horizontal sliders are `w-full`; constrain with `className="max-w-xs"`.
- **Look:** track `h-1 bg-muted`, filled range `bg-primary` (`data-slot="slider-range"`), thumb `size-3` white with `border-ring` and a hover/focus ring. The thumb and Control parts are not exposed as props; restyle from the root with `*:` / `**:data-[slot=slider-thumb]:size-4`, or edit the ui file.
- **State attributes:** `data-orientation`, `data-disabled`, `data-dragging` on all parts (migration file `reference/official-skills/migrate-radix-to-base/form-controls.md` → slider); the ui file uses `data-horizontal:` / `data-vertical:` utilities.
- **Tokens:** `--muted` (track), `--primary` (range), `--ring` (thumb border/ring) (`reference/theming/tokens.md`).
- **RTL:** `components/ui-rtl/slider.tsx` (`registry/examples/slider-rtl.tsx`).

## 7. Pitfalls

- **Scalar `defaultValue={50}` renders two thumbs.** Cause: the installed wrapper only counts thumbs for array values (see Styling). The generic Base UI advice in `.claude/skills/shadcn/rules/base-vs-radix.md` → Slider (scalar for one thumb) does not fit this wrapper. Fix: `defaultValue={[50]}` / `value={[n]}`.
- **TypeScript error in `onValueChange={setValue}`.** Cause: the callback value is typed `number | readonly number[]`. Fix: `onValueChange={(v) => setValue(v as number[])}` (official `slider-controlled.tsx`).
- **Saving on every pixel of drag.** Cause: `onValueChange` fires continuously. Fix: persist in `onValueCommitted` (fires on release/keyboard commit, not when unchanged). Radix name `onValueCommit` does not exist here.
- **Radix props `inverted`, `dir`, `minStepsBetweenThumbs`.** Dropped or renamed: use `minStepsBetweenValues`; RTL through `DirectionProvider` (migration file → slider).
- **Label does nothing / thumbs unnamed.** Cause: the Slider root is a `div` with `role="group"`; `htmlFor` cannot target it. Fix: give the label an `id` and pass `aria-labelledby` to the Slider; Base UI forwards it to every thumb input (snippet). For ranges, per-thumb labels (Base UI `Slider.Thumb` getAriaLabel) are not reachable through the wrapper, which renders the thumbs itself; edit the ui file if each thumb needs its own name.
- **Vertical slider collapses.** Fix: give it a height (`h-40`) and a parent that allows it.
- **Value missing on submit.** Fix: `name` on the Slider (Base UI: identifies the field when a form is submitted).
- **No `"use client"` in `components/ui/slider.tsx`.** It has no hooks, so it renders in a Server Component, but passing `onValueChange` requires a Client Component parent (Next.js). Vite: not applicable.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/slider.json` (ships only `components/ui/slider.tsx`); add `field.json` or `label.json` for labels. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--muted`, `--primary`, `--ring` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required (`DirectionProvider` only for RTL).
- [ ] An existing customized `components/ui/slider.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
