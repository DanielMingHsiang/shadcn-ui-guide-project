---
component: radio-group
category: Form
primitive: "@base-ui/react/radio-group"
related: [field, checkbox, select, toggle-group, native-select, label]
authored: true
---

# Radio Group — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/radio-group.tsx`

## 1. When to use

Use **RadioGroup** for exactly one choice from a short list where seeing every option matters (plan, shipping speed, notification channel). `RadioGroup` is Base UI `RadioGroup` (`role="radiogroup"`, one hidden input for the group); `RadioGroupItem` is Base UI `Radio.Root` (`role="radio"`) with a dot indicator.

| Need | Use instead |
|---|---|
| Many options or little space | Select, NativeSelect, or Combobox when searchable |
| 2–5 options as segmented buttons, view switcher | ToggleGroup (`.claude/skills/shadcn/rules/forms.md`) |
| Any number of options | Checkbox list |
| A single on/off | Switch or Checkbox |

Official demos: `registry/examples/radio-group-demo.tsx`, `-description.tsx` (FieldContent + FieldDescription), `-choice-card.tsx` (whole card is the label), `-fieldset.tsx` (FieldSet + FieldLegend), `-disabled.tsx`, `-invalid.tsx`; all in `registry/showcase/radio-group-example.tsx`. Field-level example: `reference/components/field/snippets/fieldset-choices.tsx`.

## 4. Styling & customization

- **Layout:** RadioGroup is `grid w-full gap-2`. Horizontal row: `className="flex gap-6"` (or `grid-cols-3` for cards). There is no orientation prop on Base UI RadioGroup; arrow keys move between items in both directions (`reference/official-skills/migrate-radix-to-base/form-controls.md` → radio-group).
- **Each item lives in a horizontal Field:** `RadioGroupItem` before `FieldLabel htmlFor` (labels `className="font-normal"`), or after `FieldContent` in choice cards. The whole card highlights via `has-data-checked` on FieldLabel (`components/ui/field.tsx`).
- **State attributes:** `data-checked` / `data-unchecked` / `data-disabled` / `data-readonly` on items and indicators (migration file above). Use `data-checked:` utilities, not `data-[state=checked]:`.
- **Default look:** `size-4 rounded-full`; checked = `bg-primary` with a `bg-primary-foreground` dot (`size-2`). Change the dot by editing the indicator `span` in the ui file, or recolor the item with `className="data-checked:bg-…"`.
- **Invalid:** `aria-invalid` on every item plus `data-invalid` on each item's Field (official `radio-group-invalid.tsx`).
- **Tokens:** `--primary`, `--primary-foreground`, `--input`, `--ring`, `--destructive` (`reference/theming/tokens.md`).
- **RTL:** `components/ui-rtl/radio-group.tsx` (`registry/examples/radio-group-rtl.tsx`).

## 7. Pitfalls

- **Radix props `orientation`, `loop`, `dir` passed to RadioGroup.** Cause: Base UI dropped them (migration file → radio-group). Fix: remove them; use `DirectionProvider` (`reference/components/direction/`) for RTL.
- **Value type is `any`.** Cause: the wrapper uses the default generic, so `onValueChange` hands you an untyped value. Fix: narrow it: `onValueChange={(v) => setPlan(v as Plan)}`.
- **No initial selection, or `defaultValue` matches nothing.** Symptom: nothing checked. Fix: `defaultValue` must equal one item's `value` exactly.
- **Label click does not select.** Fix: `FieldLabel htmlFor` equals the item `id` (official demos pair them).
- **Group has no accessible name.** Fix: wrap it in `FieldSet` + `FieldLegend` (official `radio-group-fieldset.tsx`) or pass `aria-labelledby` to RadioGroup.
- **Submitted value missing.** Fix: `name` on **RadioGroup** (it owns the hidden input), not on each item.
- **`RadioGroupItem asChild` wrapping a button / card.** Fix: wrap the item in a FieldLabel card instead (choice-card demo); for a real button element use the render prop with nativeButton true (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Building radios from `Button`s with active state.** Fix: ToggleGroup or RadioGroup (`.claude/skills/shadcn/rules/forms.md` → Option sets).
- **Disabling one option vs all.** `disabled` on RadioGroup disables every item; on a `RadioGroupItem` only that one. Add `data-disabled` on the matching Field(s) for dimmed labels.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/radio-group.json` (ships only `components/ui/radio-group.tsx`); add `field.json` for labels, fieldsets and choice cards. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--primary`, `--primary-foreground`, `--input`, `--ring`, `--destructive` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required (`DirectionProvider` only for RTL). The ui file starts with `"use client"` (Next.js); Vite ignores it.
- [ ] An existing customized `components/ui/radio-group.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
