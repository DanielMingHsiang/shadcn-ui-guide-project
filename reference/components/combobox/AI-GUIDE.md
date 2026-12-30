---
component: combobox
category: Selection
primitive: "@base-ui/react/combobox"
related: [select, native-select, command, input-group, popover, field]
authored: true
---

# Combobox — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/combobox.tsx`

## 1. When to use

Use **Combobox** when the user picks a value (or several) by **typing to filter** a list: countries, timezones, people, tags, long or server-driven lists. It is a form control with a value, a `name`, and built-in filtering, chips for multi-select, clear button and grouped lists.

| Need | Use instead |
|---|---|
| Short fixed list, no typing needed | Select |
| Native OS picker / no JS popup | NativeSelect |
| Search over actions or navigation (command palette), not a form value | Command |
| 2–7 options always visible | ToggleGroup or RadioGroup |
| Free text with suggestions where the typed text is the value | Base UI Autocomplete (`@base-ui/react/autocomplete`; not part of the shadcn set — build your own wrapper) |

The Radix-era shadcn "combobox" (Popover + Command) is replaced by this component; do not rebuild it for form fields. See `reference/guides/choosing-components.guide.md`.

## 2. Anatomy

```text
Combobox                     Base UI Combobox.Root (no DOM): items, value, onValueChange, multiple, name, filter
├── ComboboxInput            InputGroup + input + trigger button (showTrigger, default true) + clear (showClear)
│   └── InputGroupAddon …    optional children rendered inside the InputGroup (icons, prefixes)
└── ComboboxContent          Portal + Positioner + Popup (side bottom, align start, sideOffset 6)
    ├── ComboboxEmpty        shown only when the filtered list is empty
    └── ComboboxList         children: a function (item, index) => ComboboxItem, or static items
        ├── ComboboxItem     value = the item (string or object); check indicator built in
        └── ComboboxGroup    items={group.items} › ComboboxLabel + ComboboxCollection (item fn) + ComboboxSeparator

Multiple:  ComboboxChips(ref=anchor) › ComboboxValue((values) => ComboboxChip… + ComboboxChipsInput)
           ComboboxContent anchor={anchor}
Button-triggered: ComboboxTrigger(render=Button) › ComboboxValue ; ComboboxInput moves inside ComboboxContent
```

- Exports (`api.md`): `Combobox`, `ComboboxInput`, `ComboboxContent`, `ComboboxList`, `ComboboxItem`, `ComboboxGroup`, `ComboboxLabel`, `ComboboxCollection`, `ComboboxEmpty`, `ComboboxSeparator`, `ComboboxChips`, `ComboboxChip`, `ComboboxChipsInput`, `ComboboxTrigger`, `ComboboxValue`, `useComboboxAnchor`. `ComboboxClear` exists in the file but is not exported; use `showClear`.
- `Combobox` is `ComboboxPrimitive.Root` unchanged, so all root props in `api.md` apply.

## 3. Patterns

**Basic.** `items` + `ComboboxList` render function (`registry/examples/combobox-basic.tsx`). Filtering against the item label is built in.

**Object items.** Items shaped `{ value, label }` work without extra props: Base UI shows `label` in the input and submits `value`. For other shapes set `itemToStringLabel` (display) and `itemToStringValue` (form value); the official custom demo passes `itemToStringValue` (`registry/examples/combobox-custom.tsx`).

**Controlled.** `value` + `onValueChange`; single mode passes `Item | null` (null after clearing). Snippet: `snippets/controlled-combobox.tsx` (Field + label, `showClear`, `autoHighlight`, `name`).

**Multiple with chips.** `multiple`, `ComboboxChips` with `ref={anchor}` from `useComboboxAnchor()`, chips rendered from `ComboboxValue`'s render function, `ComboboxContent anchor={anchor}` (`registry/examples/combobox-multiple.tsx`). Snippet: `snippets/multi-combobox.tsx` (reusable wrapper, invalid state, form name). `showRemove={false}` on `ComboboxChip` hides the remove button (showcase `ComboboxMultipleNoRemove`).

**Groups.** Pass `[{ value: "Europe", items: [...] }, …]`; inside `ComboboxList` render `ComboboxGroup items={group.items}` with `ComboboxLabel` and a `ComboboxCollection` render function (`registry/examples/combobox-groups.tsx`).

**Async / server search.** `filter={null}` disables built-in filtering; drive requests from `onInputValueChange` and replace `items` with the response. Keep the selected item in `items` and compare with `isItemEqualToValue`. Snippet: `snippets/async-combobox.tsx`. To filter yourself but keep Base UI matching rules, `Combobox.useFilter()` from `@base-ui/react/combobox` returns locale-aware matchers to use with `filteredItems`.

**Button trigger (popup with search inside).** `ComboboxTrigger render={<Button variant="outline" />}` showing `<ComboboxValue />`, and `<ComboboxInput showTrigger={false} />` as the first child of `ComboboxContent` (`registry/examples/combobox-popup.tsx`). The content styles an input group placed inside it automatically.

**Addons.** Put `InputGroupAddon` as children of `ComboboxInput` (`registry/examples/combobox-input-group.tsx`; adjust `alignOffset` on `ComboboxContent` so the popup lines up with the field).

**Forms.** Native submit: `name` on `Combobox` submits the serialized value through a hidden input (one hidden input per value in `multiple` mode). The showcase `ComboboxWithForm` (`registry/showcase/combobox-example.tsx`) puts `name` on `ComboboxInput` instead, which submits the visible text. With react-hook-form, map `field.value` / `field.onChange` to `value` / `onValueChange` in a `Controller`, as for Select.

**In a dialog.** Works directly (`ComboboxInDialog` in the showcase).

## 4. Styling & customization

- **Width.** `className` on `ComboboxInput` goes to the `InputGroup` wrapper (default `w-auto`); use `className="w-full"` in forms. The popup is at least the anchor width plus room for the trigger; set `className="w-60"` on `ComboboxContent` for a fixed width.
- **Trigger and clear.** `showTrigger={false}` hides the chevron button; `showClear` adds an X (the chevron hides while the clear button is present) (`registry/examples/combobox-clear.tsx`).
- **States.** Item: `data-highlighted` (keyboard/pointer highlight, styled `bg-accent`), `data-selected`, `data-disabled`. Popup and list: `data-empty`, `data-open` / `data-closed`, `data-side` (`node_modules/@base-ui/react/combobox/**/*DataAttributes.d.ts`). Popup with an anchor gets `data-chips="true"`.
- **Invalid.** `aria-invalid` on `ComboboxInput` (or on `ComboboxChipsInput`; `ComboboxChips` turns red via `has-aria-invalid`) plus `data-invalid` on Field (`registry/examples/combobox-invalid.tsx`).
- **Disabled.** `disabled` on `Combobox` or `ComboboxInput`; per-item `disabled` on `ComboboxItem` (`registry/examples/combobox-disabled.tsx`, showcase `ComboboxDisabledItems`).
- **List height.** `ComboboxList` caps at `--spacing(72)` and scrolls; override with `className` on `ComboboxList`.
- **Slots.** `combobox-content`, `combobox-list`, `combobox-item`, `combobox-chips`, `combobox-chip`, `combobox-chip-input`, `combobox-empty`, `combobox-trigger`, `combobox-label`, `combobox-separator`.
- **Tokens.** `--popover`, `--accent`, `--accent-foreground`, `--input`, `--ring`, `--destructive`, `--muted`, `--muted-foreground`, `--border` (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/combobox.tsx`, demo `registry/examples/combobox-rtl.tsx`.

## 5. Extending

- **Domain wrappers** (`CountryCombobox`, `TagInput`) over the exported parts; keep `components/ui/combobox.tsx` upstream-identical. Snippet: `snippets/multi-combobox.tsx`.
- **Root behavior props** (`api.md`): `autoHighlight` (first match highlighted while typing, `registry/examples/combobox-auto-highlight.tsx`), `openOnInputClick` (default true), `limit` (cap rendered matches), `locale` (string comparison), `autoComplete` (browser autofill hint on the hidden input), `modal` (default false), `virtualized` (when you virtualize the list yourself), `inline` (list rendered without a popup), `grid`.
- **Creatable values.** When `ComboboxEmpty` would show, render a "Create “query”" button that appends to `items` and sets `value`; keep the typed query via `inputValue` / `onInputValueChange`.
- **Focus control.** `ComboboxContent` forwards `initialFocus` / `finalFocus`.

## 6. Accessibility

- Base UI implements the ARIA combobox pattern (input + listbox, arrow-key navigation that loops back to the input; `loopFocus` defaults to true).
- Label the input: `FieldLabel htmlFor` + `id` on `ComboboxInput` (or `ComboboxChipsInput`); the showcase uses `className="sr-only"` on the label when it must be hidden.
- Always render `ComboboxEmpty` so "no results" is visible.
- The chip remove buttons and the clear button are icon-only and the installed file adds no `aria-label` or sr-only text to them (Base UI ChipRemove / Clear do not add one either). If your audit requires names, add them in a wrapper or a small edit of the ui file.

## 7. Pitfalls

- **Rebuilding the Radix-era Popover + Command combobox for a form field.** No value, no `name`, no form semantics. Fix: Combobox. Use Command only for actions.
- **`null` or `undefined` entries in `items`.** Base UI does not support nullish entries (`root/AriaCombobox.d.ts`). The Select-style `{ value: null }` placeholder item is not a Combobox idiom: use `placeholder` on `ComboboxInput` (or on `ComboboxValue` for the button trigger).
- **Popup positioned under the input only, not the chips box.** Cause: missing anchor. Fix: `useComboboxAnchor()` → `ref` on `ComboboxChips` and `anchor` on `ComboboxContent`.
- **Input shows `[object Object]`.** Cause: object items without `label`. Fix: `{ value, label }` shape or `itemToStringLabel`.
- **Async results get filtered twice / disappear.** Cause: built-in filtering still on. Fix: `filter={null}`.
- **Selected item vanishes while searching async.** Fix: keep it in `items` and add `isItemEqualToValue` (`snippets/async-combobox.tsx`).
- **Width classes on `ComboboxInput` "do nothing" on the input.** They apply to the InputGroup wrapper, which is the intended target.
- **`useState<string>` with `onValueChange={setValue}` fails to type-check.** Single mode emits `null`; type state as `T | null`.
- **`asChild` on `ComboboxTrigger`.** Fix: `render={<Button variant="outline" />}`; `nativeButton={false}` for non-button elements (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **`ComboboxEmpty` text never shows.** It is hidden unless the popup has `data-empty`; it must be inside `ComboboxContent`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/combobox.json` (the item also brings `button`, `input-group`, `input`, `textarea`). Add `field.json` for labels. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `lucide-react`, `cn`.
- [ ] Tokens `--popover`, `--accent`, `--accent-foreground`, `--input`, `--ring`, `--destructive`, `--muted` exist (`reference/theming/tokens.md`).
- [ ] No provider required; the file is `"use client"` (Vite: no change).
- [ ] The target's existing `components/ui/combobox.tsx` (and `input-group.tsx`) were not overwritten; diff customized files first (`reference/target-project-snippet.md`).
