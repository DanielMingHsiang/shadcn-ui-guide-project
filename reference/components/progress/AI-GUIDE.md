---
component: progress
category: Feedback
primitive: "@base-ui/react/progress"
related: [spinner, skeleton, slider, toast]
authored: true
---

# Progress — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/progress.tsx`

## 1. When to use

Use **Progress** for a read-only bar showing how far a task has gone: upload, import, quota used, onboarding steps. `Progress` renders the track and indicator itself; you only add `ProgressLabel` / `ProgressValue` as children (`registry/examples/progress-label.tsx`). It is a Base UI component and a client component (`"use client"` in the ui file).

| Need | Use instead |
|---|---|
| Unknown duration, no meaningful percentage, small space | Spinner (or Progress with `value={null}`, see Styling) |
| Content placeholder while data loads | Skeleton |
| User sets the value | Slider (`registry/examples/progress-controlled.tsx` drives a Progress from a Slider) |
| Start/finish notice of a background job | Toast (`toast.promise`) |
| Gauge / meter of a static quantity (disk, battery) | Progress works visually; Base UI has a Meter primitive (`@base-ui/react/meter`) but no shadcn component wraps it in this repo |

## 4. Styling & customization

- **Value range.** `value` is required: a number between `min` (0) and `max` (100), or `null` for indeterminate. Base UI computes the indicator width inline; never set width/transform on the indicator yourself (Radix habit, see `reference/official-skills/migrate-radix-to-base/display-misc.md` → progress).
- **Indeterminate needs styling.** With `value={null}` the root and parts get `data-indeterminate`, and Base UI gives the indicator no width, so the installed component shows an empty track. Add your own style, e.g. `className="data-indeterminate:**:data-[slot=progress-indicator]:w-1/3 data-indeterminate:**:data-[slot=progress-indicator]:animate-pulse"`. Snippet: `snippets/progress-states.tsx`.
- **State attributes:** `data-progressing`, `data-complete` (value reached max), `data-indeterminate` (from `ProgressRootDataAttributes.d.ts`). Example: green when done, `data-complete:**:data-[slot=progress-indicator]:bg-emerald-600`.
- **Track height / colors without editing the ui file.** The track is a direct child of the root: `*:data-[slot=progress-track]:h-2`; indicator: `**:data-[slot=progress-indicator]:bg-…`. Defaults: track `h-1 bg-muted rounded-full`, indicator `bg-primary transition-all`.
- **Layout.** The root is `flex flex-wrap gap-3`; the track is `w-full`, so label and value sit on the first row and the track wraps below. `ProgressValue` has `ml-auto` to push it right. Width comes from the parent; add `w-full max-w-sm` as the demos do.
- **Value text.** `ProgressValue` renders the formatted percentage; pass a function child `(formattedValue, value) => …` for custom text, `format` (Intl.NumberFormat options) and `locale` on `Progress` to change the number format.
- **Tokens:** `--primary`, `--muted`, `--muted-foreground` (`reference/theming/tokens.md`).
- **RTL:** Base UI positions the fill with `insetInlineStart`, so it follows direction; only `ProgressValue` uses physical `ml-auto`. The RTL variant `components/ui-rtl/progress.tsx` switches it to `ms-auto` (`registry/examples/progress-rtl.tsx`).

## 7. Pitfalls

- **Bar is always full or always empty.** Cause: Radix-era `ProgressIndicator style={{ transform: … }}` or a hand-written width. Fix: just pass `value` to `Progress`; delete manual indicator styles.
- **Type error: `value` is missing.** Cause: Base UI requires it. Fix: pass a number, or `null` for indeterminate.
- **Indeterminate shows nothing.** Cause: no indicator width in that state. Fix: style `data-indeterminate` (`snippets/progress-states.tsx`) or use Spinner.
- **Two tracks rendered.** Cause: adding `<ProgressTrack><ProgressIndicator /></ProgressTrack>` as children; `Progress` already renders them. Fix: only label/value as children. Build from `ProgressTrack`/`ProgressIndicator` alone only in a custom component on `@base-ui/react/progress` directly.
- **Unlabeled progressbar.** Cause: no `ProgressLabel` and no `aria-label`. Fix: add `ProgressLabel` (it wires `aria-labelledby`), or `aria-label` when there is no visible label. Use `getAriaValueText` for non-percentage values ("3 of 8 steps").
- **Value never reaches 100.** Cause: `max` not set for step counts. Fix: `max={steps}` and `value={current}`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/progress.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--primary`, `--muted`, `--muted-foreground` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required. Render it from a client component when the value changes over time (Vite: no directive needed).
- [ ] The target's existing `components/ui/progress.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
