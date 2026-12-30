---
component: checkbox
category: Form
primitive: "@base-ui/react/checkbox"
related: [field, switch, radio-group, toggle-group, table, data-table, label]
authored: true
---

# Checkbox — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/checkbox.tsx`

## 1. When to use

Use **Checkbox** for a boolean that takes effect when a form is submitted (accept terms, remember me), for picking any number of items from a list, and for row selection in tables. It is Base UI `Checkbox.Root` (a `<span role="checkbox">` plus a hidden `<input>`) with a check icon indicator.

| Need | Use instead |
|---|---|
| Setting that applies immediately (on/off) | Switch (`.claude/skills/shadcn/rules/forms.md`: Switch for settings, Checkbox for forms) |
| Exactly one choice from a few options | RadioGroup |
| 2–7 options shown as buttons | ToggleGroup |
| Many options in a compact control | Select (multiple) or Combobox |

Official demos: `registry/examples/checkbox-basic.tsx` (Field + label), `-description.tsx` (FieldContent + FieldDescription), `-disabled.tsx`, `-invalid.tsx`, `-group.tsx` (FieldSet + FieldLegend list), `-table.tsx` (row selection); tri-state header checkbox with TanStack Table in `registry/examples/data-table-demo.tsx` and `registry/blocks/dashboard-01/`; react-hook-form arrays in `registry/examples/form-rhf-checkbox.tsx`.

Snippet: `snippets/select-all-checkbox.tsx` — Base UI `CheckboxGroup` with a `parent` "select all" checkbox (automatic indeterminate) and styling for the mixed state.

## 4. Styling & customization

- **State attributes** (Base UI, `node_modules/@base-ui/react/checkbox/root/CheckboxRootDataAttributes.d.ts`): `data-checked`, `data-unchecked`, `data-indeterminate`, `data-disabled`, `data-readonly`, `data-required`. Style with `data-checked:` / `data-indeterminate:` utilities, not Radix `data-[state=checked]:`.
- **Default look:** `size-4 rounded-[4px]`; checked = `bg-primary text-primary-foreground`. An invisible `after:` hit area (`-inset-x-3 -inset-y-2`) enlarges the click target.
- **Indeterminate is not styled by default.** The ui file styles only `data-checked`, and the indicator shows the same `CheckIcon` for checked and indeterminate. Add classes for the mixed state (see the snippet) or edit the ui file to render a `MinusIcon` when indeterminate.
- **Placement:** in a horizontal Field put the Checkbox **before** its `FieldLabel`; give list labels `className="font-normal"` (official `checkbox-group.tsx`).
- **Choice card:** wrap a horizontal Field in `FieldLabel htmlFor`; the label gets a highlighted border/background when it `has-data-checked` (`components/ui/field.tsx`; demo `registry/examples/field-choice-card.tsx`).
- **Invalid:** `aria-invalid` on the Checkbox + `data-invalid` on Field (official `checkbox-invalid.tsx`).
- **Tokens:** `--primary`, `--primary-foreground`, `--input`, `--ring`, `--destructive` (`reference/theming/tokens.md`).
- **RTL:** `components/ui-rtl/checkbox.tsx` (`registry/examples/checkbox-rtl.tsx`).

## 7. Pitfalls

- **`checked="indeterminate"` (Radix habit).** Symptom: TypeScript error. Cause: Base UI `checked` is boolean only. Fix: separate `indeterminate` prop (`reference/official-skills/migrate-radix-to-base/form-controls.md` → checkbox).
- **`onCheckedChange` typed as `boolean | "indeterminate"`.** Base UI passes `(checked: boolean, eventDetails)`. Drop `checked === true` guards and `!!value` casts in new code.
- **`onChange` handler does nothing useful.** Cause: the Root renders a `span`; `onChange` is omitted from its props. Fix: `onCheckedChange`.
- **`data-[state=checked]:` classes have no effect.** Fix: `data-checked:` (attribute mapping in the migration file above).
- **Select-all header looks checked when only some rows are selected.** Cause: indeterminate reuses the check icon and the ui file has no `data-indeterminate` styles. Fix: style it (snippet), or show a dash icon.
- **Hand-rolled select-all state.** Works (official `checkbox-table.tsx`) but easy to get wrong; `CheckboxGroup` with `allValues` + a `parent` checkbox derives checked and indeterminate for you. Children need `value` (it falls back to `name`).
- **Label click does not toggle.** Fix: `FieldLabel htmlFor` equals the Checkbox `id` (Base UI puts the `id` on the hidden input).
- **Wrapping it in a `<button>` or passing `asChild`.** Symptom: nested interactive elements. Fix: use it as is; to render a real button use the render prop plus nativeButton true (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Form gets nothing when unchecked.** Native behavior: unchecked boxes submit no value. Fix: `uncheckedValue="false"` if the server needs a value; checked submits `value` or `"on"`.
- **Read-only display shown as disabled.** Cause: `disabled` dims it. Fix: `readOnly` blocks toggling (sets `data-readonly`) and the ui file adds no dimming for it.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/checkbox.json` (ships only `components/ui/checkbox.tsx`); add `field.json` for labels/lists and `table.json` for row selection. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react` (also provides `@base-ui/react/checkbox-group`), `lucide-react` (check icon), `cn`.
- [ ] Tokens `--primary`, `--primary-foreground`, `--input`, `--ring`, `--destructive` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required. The ui file starts with `"use client"` (Next.js); Vite ignores it.
- [ ] An existing customized `components/ui/checkbox.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
