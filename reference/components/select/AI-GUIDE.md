---
component: select
category: Selection
primitive: "@base-ui/react/select"
related: [native-select, combobox, radio-group, toggle-group, dropdown-menu, field]
authored: true
---

# Select — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/select.tsx`

## 1. When to use

Use **Select** to pick one value (or several, with `multiple`) from a short, fixed list of predefined options in a styled popup: theme, region, status, department. It is a form control: it has a value, a `name` for form submission, and a trigger that shows the selected label.

| Need | Use instead |
|---|---|
| The user must type to search, the list is long or loaded async, or new values may be created | Combobox |
| Native browser picker (mobile wheel, no JS popup, best performance) | NativeSelect |
| 2–7 options that should all stay visible | ToggleGroup (compact) or RadioGroup (labeled form options) — `.claude/skills/shadcn/rules/forms.md` |
| A list of actions/commands, not a value | DropdownMenu, or Command for searchable actions |
| Picking a date | DatePicker (Popover + Calendar) |

More decision rows: `reference/guides/choosing-components.guide.md`.

## 2. Anatomy

```text
Select                       Base UI Select.Root (no DOM): items, value/defaultValue, onValueChange, name, multiple
├── SelectTrigger            button; size "default" | "sm"; renders the chevron icon itself
│   └── SelectValue          shows the selected item's label (needs `items` or a children function)
└── SelectContent            Portal + Positioner + Popup + List; scroll arrows built in
    ├── SelectGroup
    │   ├── SelectLabel      heading of the GROUP (Base UI GroupLabel), not the field label
    │   └── SelectItem       value + label children; check indicator built in
    ├── SelectSeparator
    └── SelectGroup …
```

- Exports (`api.md`): `Select`, `SelectTrigger`, `SelectValue`, `SelectContent`, `SelectGroup`, `SelectLabel`, `SelectItem`, `SelectSeparator`, `SelectScrollUpButton`, `SelectScrollDownButton`. The scroll buttons are already rendered inside `SelectContent`.
- `Select` is `SelectPrimitive.Root` re-exported unchanged, so every Base UI root prop listed in `api.md` works on it.
- `SelectContent` defaults: `side="bottom"`, `sideOffset={4}`, `align="center"`, `alignItemWithTrigger={true}`.

## 3. Patterns

**Basic (uncontrolled).** Define an `items` array, pass it to `Select`, render the same array as `SelectItem`s. The `{ value: null }` entry is the placeholder: `SelectValue` shows its label while nothing is selected. Official: `registry/examples/select-demo.tsx`, rule `.claude/skills/shadcn/rules/base-vs-radix.md` → Select.

```tsx
const items = [
  { label: "Select a fruit", value: null },
  { label: "Apple", value: "apple" },
]
<Select items={items} defaultValue="apple">…</Select>
```

**Placeholder: two working forms.** In `@base-ui/react` 1.10, `SelectValue` also accepts `placeholder` (`node_modules/@base-ui/react/select/value/SelectValue.d.ts`: "overridden by `children` if specified, or by a null item's label in `items`"). The official docs use `<SelectValue placeholder="Theme" />`, the demos and skill rule use the null item. Pick one per project; the null item has the advantage that `SelectValue` resolves the label of every value from the same array.

**Controlled.** `value` + `onValueChange`. The callback signature is `(value: Value | null, eventDetails)` for single selection, so the state must be `string | null`. Snippet: `snippets/controlled-select.tsx` (also shows filtering the null item out of the rendered list so it cannot be picked).

**Inside a form.** Wrap in `Field`; pair `FieldLabel htmlFor` with an `id` on `SelectTrigger` (as `registry/examples/form-rhf-select.tsx` does); set `name` on `Select` so the hidden input lands in `FormData`; mirror errors with `data-invalid` on Field and `aria-invalid` on `SelectTrigger` (`registry/examples/select-invalid.tsx`). Snippet: `snippets/select-in-form.tsx`. With react-hook-form, pass `field.value` / `field.onChange` to `value` / `onValueChange` (`registry/examples/form-rhf-select.tsx`); TanStack Form: `registry/examples/form-tanstack-select.tsx`.

**Groups.** `SelectGroup` + `SelectLabel` + `SelectSeparator` (`registry/examples/select-groups.tsx`). Pass one flat `items` array covering all groups so `SelectValue` can resolve every label.

**Multiple.** `multiple` + `defaultValue={[]}`; give `SelectValue` a children function to summarize (`registry/showcase/select-example.tsx` → `SelectMultiple`; snippet `snippets/option-select.tsx`).

**Object values.** Pass objects as `SelectItem` `value` and set `itemToStringValue` (form value) and, if the object is not `{ value, label }`, `itemToStringLabel`; render the trigger with a children function (`registry/showcase/select-example.tsx` → `SelectPlan`). For objects that are not referentially stable, add `isItemEqualToValue`.

**Rich labels.** `items` labels may be React nodes (icon + text); `SelectValue` renders that node in the trigger (`registry/showcase/select-example.tsx` → `SelectWithIcons`).

**Popup position.** Default `alignItemWithTrigger` overlays the popup so the selected item sits on the trigger (mouse input only; Base UI disables it automatically when space is short). For a classic dropdown below the trigger, or when you set `side`, set `alignItemWithTrigger={false}` on `SelectContent` (`registry/examples/select-align-item.tsx`, `SelectSides` in the showcase).

**In a dialog.** Works as is (`registry/showcase/select-example.tsx` → `SelectInDialog`); the popup is portalled above the dialog.

## 4. Styling & customization

- **Width.** `SelectTrigger` is `w-fit`; set `className="w-full"` (in forms) or a fixed width (`w-48`). The popup is at least the trigger width (`w-(--anchor-width) min-w-36`); widen with `className` on `SelectContent`.
- **Size.** `size="sm"` on `SelectTrigger` (h-7) next to small buttons; default is h-8.
- **States from attributes.** Trigger: `data-placeholder` (muted text while empty), `data-popup-open`, `data-disabled`, `aria-invalid`. Item: `data-selected`, `data-highlighted`, `data-disabled` (`node_modules/@base-ui/react/select/item/SelectItemDataAttributes.d.ts`). The shipped item highlight uses `focus:bg-accent`.
- **Disabled.** `disabled` on `Select` for the whole control, on `SelectItem` for single options (`registry/examples/select-disabled.tsx`).
- **Long lists.** The popup caps at `max-h-(--available-height)` and shows scroll arrows (`registry/examples/select-scrollable.tsx`). Add `className="max-h-64"` on `SelectContent` for a shorter list.
- **Slots.** `data-slot="select-trigger" | "select-value" | "select-content" | "select-item" | "select-group" | "select-label" | "select-separator"`.
- **Tokens.** `--popover`/`--popover-foreground` (popup), `--accent`/`--accent-foreground` (highlight), `--input`, `--ring`, `--destructive`, `--muted-foreground` (`reference/theming/tokens.md`).
- **RTL.** The installed file uses physical classes (`pr-8`, `right-2` for the check). RTL set: `components/ui-rtl/select.tsx`, demo `registry/examples/select-rtl.tsx`.

## 5. Extending

- **Typed domain wrapper.** Build `StatusSelect`, `CountrySelect`, … on top of the parts; generate `items` (with the null placeholder) from the option list once. Snippet: `snippets/option-select.tsx` (generic `OptionSelect<T>` narrowing `onValueChange` to the option union, plus a multiple-select summary).
- **Field label vs group label.** For a label rendered by the field, use `FieldLabel`; Base UI's own `Select.Label` part is not wrapped by the shadcn file. `SelectLabel` is only for group headings.
- **Imperative close.** `actionsRef` exposes `close()` / `unmount()`; prefer controlled `open` + `onOpenChange`.
- **Non-modal.** `modal` defaults to `true` (page scroll locked, outside pointer blocked while open). Set `modal={false}` when the select lives in a scrolling toolbar.
- **Edit the ui file only** for app-wide changes (icon, item padding). Note the edit at the top of the file.

## 6. Accessibility

- Base UI provides the trigger/listbox semantics, arrow-key navigation and typeahead. Typeahead matches the item text; set `label` on a `SelectItem` whose children are not plain text (icon + text, rich layout).
- Give the trigger an accessible name: `FieldLabel htmlFor` + `id` on `SelectTrigger`, or `aria-label` when there is no visible label (toolbars).
- Errors: `aria-invalid` on `SelectTrigger` plus a `FieldError` (role="alert").
- Icons inside item labels are decorative; keep the text in the label.

## 7. Pitfalls

- **Trigger shows the raw value (`"eu-central-1"`) instead of the label.** Cause: no `items` on `Select` and no children function on `SelectValue` (Radix rendered the item text automatically). Fix: pass `items`, or `<SelectValue>{(v) => labels[v]}</SelectValue>` (`reference/official-skills/migrate-radix-to-base/form-controls.md`).
- **TypeScript error on `useState<string>` + `onValueChange={setValue}`.** Cause: Base UI passes `string | null` (plus `eventDetails`). Fix: `useState<string | null>` or wrap the setter.
- **Radix position="popper" on `SelectContent` is not a prop here.** Symptom: popup still covers the trigger. Fix: `alignItemWithTrigger={false}` (the official `SelectSides` showcase pairs it with `side`).
- **`asChild` on `SelectTrigger`.** Fix: `render={<Button variant="ghost" />}`; add `nativeButton={false}` if the rendered element is not a button (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **`SelectLabel` used as the form label.** It is the group heading (Base UI `GroupLabel`) and renders inside the popup. Fix: `FieldLabel` outside the Select.
- **The placeholder option is selectable.** Cause: the `{ value: null }` item is rendered as a `SelectItem`. That is fine when "no value" is valid; otherwise filter it out of the rendered list and keep it only in `items` (`snippets/controlled-select.tsx`).
- **Value missing from `FormData`.** Cause: `name` missing on `Select`. Fix: `name="team"` on the root (not on the trigger).
- **Object values never show as selected.** Cause: new object instances each render and the default `Object.is` comparison. Fix: stable references or `isItemEqualToValue`.
- **Label shows only for some values in grouped lists.** Cause: `items` contains only one group. Fix: one flat array with every option.
- **Native mobile picker expected.** Base UI Select always renders its own popup; use NativeSelect.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/select.json`. Add `field.json` too for form usage. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `lucide-react`, `cn` (versions: `reference/VERSIONS.md`).
- [ ] Tokens `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--input`, `--ring`, `--destructive`, `--muted-foreground` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required. The file starts with `"use client"`; in Vite there is nothing to change.
- [ ] Every `Select` has `items` (or a `SelectValue` children function) and state typed `T | null`.
- [ ] The target's existing `components/ui/select.tsx` was not overwritten; diff a customized one first (`reference/target-project-snippet.md`).
