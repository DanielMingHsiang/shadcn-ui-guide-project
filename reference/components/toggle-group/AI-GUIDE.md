---
component: toggle-group
category: Selection
primitive: "@base-ui/react/toggle-group"
related: [toggle, radio-group, tabs, select, button-group]
authored: true
---

# Toggle Group — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/toggle-group.tsx`

## 1. When to use

Use **ToggleGroup** for a compact set of 2–7 always-visible options: segmented controls (view mode, time range, alignment), single choice by default or several with `multiple`. The official skill rule says option sets use ToggleGroup instead of hand-looped Buttons with active state (`.claude/skills/shadcn/rules/forms.md`).

| Need | Use instead |
|---|---|
| One on/off button on its own | Toggle |
| Labeled single choice in a form, with descriptions | RadioGroup |
| Switch between panels of content | Tabs |
| More than ~7 options, or limited space | Select |
| Group of unrelated action buttons | ButtonGroup |

## 4. Styling & customization

- **Value model (Base UI).** `value` / `defaultValue` are always arrays, single mode included: `defaultValue={["list"]}`. `onValueChange` receives `(groupValue: string[], eventDetails)`. Add `multiple` for multi-select. Rule: `.claude/skills/shadcn/rules/base-vs-radix.md` → ToggleGroup.
- **Variant and size** are set on the group (variant="outline", size="sm" | "lg") and passed to items through context; when the group sets them, they win over values set on an item.
- **Spacing.** `spacing` defaults to `2` (gap between separate buttons, changelog in `docs.official.md`). `spacing={0}` joins the items into one segmented control (shared borders, rounded only at the ends) — `registry/examples/toggle-group-spacing.tsx`.
- **Orientation.** `orientation="vertical"` stacks items and fixes the joined borders/radii for that axis (`registry/examples/toggle-group-vertical.tsx`).
- **Pressed style.** Items are Base UI Toggles: `aria-pressed="true"` and `data-pressed` when on. The shipped style uses `aria-pressed:bg-muted`; target `data-pressed:` in your own classes.
- **Custom content.** Items accept any children and `className` for size (`registry/examples/toggle-group-font-weight-selector.tsx`).
- **Disabled.** `disabled` on the group or per item (`registry/examples/toggle-group-disabled.tsx`).
- **Slots.** `toggle-group` (with `data-variant`, `data-size`, `data-spacing`, `data-orientation`) and `toggle-group-item`.
- **Tokens.** `--muted`, `--foreground`, `--input` (outline), `--ring` (`reference/theming/tokens.md`). RTL: `components/ui-rtl/toggle-group.tsx`, `registry/examples/toggle-group-rtl.tsx`.

## 7. Pitfalls

- **Radix `type="single"` / `type="multiple"`.** The official docs' Usage block still shows the type prop; it is not a Base UI prop. Fix: remove it for single, use `multiple` for multi (`reference/official-skills/migrate-radix-to-base/disclosure.md` → toggle-group).
- **String `value` / `defaultValue`.** Symptom: nothing appears pressed. Fix: wrap in an array, `value={[view]}`.
- **Single selection becomes empty.** Clicking the pressed item emits `[]`, so `setValue(v[0])` stores `undefined` (also in the official font-weight demo). Fix: ignore empty arrays when one option must stay selected — `snippets/required-single-toggle-group.tsx`.
- **Styling with `data-[state=on]:`.** Radix attribute; never set by Base UI (the class in `toggle.tsx` is dead). Fix: `data-pressed:` or `aria-pressed:`.
- **Icon-only items without a name.** Fix: `aria-label` on each `ToggleGroupItem`.
- **Radix `rovingFocus` / `loop`.** Roving focus is always on; `loop` is `loopFocus` (default true).
- **Expecting a form value.** ToggleGroup renders no hidden input or `name`. Fix: keep it controlled and submit the state, or use RadioGroup in native forms.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/toggle-group.json` (includes `toggle`). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`.
- [ ] Tokens `--muted`, `--foreground`, `--input`, `--ring` exist (`reference/theming/tokens.md`).
- [ ] No provider required (`"use client"` file; Vite: no change).
- [ ] The target's existing `components/ui/toggle-group.tsx` / `toggle.tsx` were not overwritten; diff customized files first (`reference/target-project-snippet.md`).
