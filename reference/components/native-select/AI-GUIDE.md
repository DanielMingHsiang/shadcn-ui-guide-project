---
component: native-select
category: Selection
primitive: none
related: [select, combobox, field]
authored: true
---

# Native Select — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/native-select.tsx`

## 1. When to use

Use **NativeSelect** when you want a real `<select>`: the OS picker on mobile, zero JS popup, native form behavior (`name`, `required`, `FormData`, server actions without client state), or very long option lists where native performance matters. It is plain markup (no Base UI primitive and no `"use client"`), so it also works in React Server Components.

| Need | Use instead |
|---|---|
| Styled popup, icons or rich content in options, animations, multiple selection with chips | Select |
| Type-to-search, async options, creatable values | Combobox |
| 2–7 options that should stay visible | ToggleGroup or RadioGroup (`.claude/skills/shadcn/rules/forms.md`) |

Official comparison: `docs.official.md` → Native Select vs Select.

## 4. Styling & customization

- **`className` lands on the wrapper `div`, not on `<select>`.** The wrapper (`data-slot="native-select-wrapper"`, `w-fit`) holds the select (`w-full`) and the chevron. `className="w-full"` makes the whole control full width; every other prop (`value`, `defaultValue`, `onChange`, `name`, `required`, `disabled`, `id`, `aria-invalid`, `ref`) is spread onto the `<select>`.
- **Size.** `size="sm"` (h-7) or `"default"` (h-8). The shadcn `size` prop replaces the native `size` attribute, which is omitted from the type.
- **Placeholder.** Use a first `NativeSelectOption` with `value=""` (official usage). Add `required` on `NativeSelect` so the empty option fails native validation.
- **Groups.** `NativeSelectOptGroup` with a `label` (`registry/examples/native-select-groups.tsx`).
- **Error state.** `aria-invalid` on `NativeSelect` + `data-invalid` on the surrounding `Field` (`registry/examples/native-select-invalid.tsx`); disabled: `registry/examples/native-select-disabled.tsx` (the wrapper dims via `has-[select:disabled]:opacity-50`).
- **Option colors.** Options and optgroups use the system colors `bg-[Canvas] text-[CanvasText]`, so the OS dropdown stays legible in dark mode. Browsers ignore most other option styling; do not try to put icons in options.
- **Slots.** `native-select-wrapper`, `native-select`, `native-select-icon`, `native-select-option`, `native-select-optgroup`.
- **Tokens.** `--input`, `--ring`, `--destructive`, `--muted-foreground`, `--primary` (selection) — `reference/theming/tokens.md`.
- **RTL.** The chevron is placed with `right-2.5` and the select pads `pr-8`; the RTL set is `components/ui-rtl/native-select.tsx` (`registry/examples/native-select-rtl.tsx`).

## 7. Pitfalls

- **Width classes have no effect on the `<select>`.** Cause: `className` goes to the wrapper. Fix: size the wrapper (`className="w-full max-w-xs"`); the select already fills it.
- **Using Base UI Select props.** `items`, `onValueChange`, `SelectValue` do not exist here. Fix: native API — `value` + `onChange={(e) => setValue(e.target.value)}`; values are always strings (`""` for the placeholder, not `null`).
- **Placeholder submitted as a value.** Cause: placeholder option has a non-empty value. Fix: `value=""` plus `required`, or validate `""` yourself.
- **`multiple` looks broken.** The select has a fixed `h-8` and a chevron overlay, made for a single-line picker. Fix: use Select with `multiple`, or a list of checkboxes.
- **Label not linked.** Fix: `FieldLabel htmlFor` + `id` on `NativeSelect` (the `id` reaches the `<select>`).
- **Expecting the custom popup look.** The opened list is drawn by the OS and cannot be themed beyond colors; use Select when the design requires it.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/native-select.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `lucide-react`, `cn`. No Base UI dependency.
- [ ] Tokens `--input`, `--ring`, `--destructive`, `--muted-foreground` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider; no `"use client"` needed unless you attach handlers in the same component (Vite: nothing to change).
- [ ] The target's existing `components/ui/native-select.tsx` was not overwritten; diff a customized one first (`reference/target-project-snippet.md`).
