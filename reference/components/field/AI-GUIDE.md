---
component: field
category: Form
primitive: none
related: [input, input-group, textarea, select, native-select, combobox, checkbox, radio-group, switch, slider, label]
authored: true
---

# Field — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/field.tsx`

## 1. When to use

Use the **Field** family for **every** form layout: it ties a label, a control, help text and an error message together, handles vertical, horizontal and responsive orientation, and styles the whole block in error and disabled states. It is plain markup and has no Base UI primitive, so it works with any control and any form library.

The official skill states the rule directly (`.claude/skills/shadcn/rules/forms.md`): forms use `FieldGroup` + `Field`, never raw `div`s with `space-y-*`.

Do NOT use it for:

| Need | Use instead |
|---|---|
| A button or icon inside the input box | InputGroup (`InputGroupInput` + `InputGroupAddon`); wrap the InputGroup in a Field |
| Standalone label next to a control outside a form | Label |
| Toggle between 2–5 options | ToggleGroup inside a Field |
| Read-only key/value display | Item or a description list |

## 2. Anatomy

```text
FieldGroup                 stacks fields; container for @container/field-group responsive rules
├── Field                  one field: role="group"; orientation vertical | horizontal | responsive
│   ├── FieldLabel         <label>; set htmlFor to the control id
│   ├── <control>          Input, Textarea, Select, Switch, Checkbox, …
│   ├── FieldDescription   help text (optional)
│   └── FieldError         role="alert"; children OR errors={[{ message }]}
├── FieldSeparator         visual divider between fields or sections (optional)
└── FieldSet               semantic group (fieldset)
    ├── FieldLegend        legend; variant "legend" (default) or "label"
    ├── FieldDescription
    └── Field …
Field (horizontal) with FieldContent   FieldContent groups FieldTitle + FieldDescription next to a control
```

- Exports (`api.md`): `Field`, `FieldContent`, `FieldDescription`, `FieldError`, `FieldGroup`, `FieldLabel`, `FieldLegend`, `FieldSeparator`, `FieldSet`, `FieldTitle`.
- `FieldContent` is only needed when a label and description sit beside a control (switch rows, choice cards).
- In horizontal checkbox and radio rows, put the control **before** the label (`registry/examples/field-checkbox.tsx`).

## 3. Patterns

**Static form.** `FieldGroup` › `Field` › `FieldLabel` + control + `FieldDescription`. Snippet: `snippets/basic-field.tsx`; official `registry/examples/field-demo.tsx`.

**Validation state (any library).** Mirror the error on both levels, as the official docs require (`docs.official.md` → Validation and Errors):

```tsx
<Field data-invalid={invalid}>
  <FieldLabel htmlFor="email">Email</FieldLabel>
  <Input id="email" aria-invalid={invalid} />
  {invalid && <FieldError errors={[error]} />}
</Field>
```

`data-invalid` on Field switches the label and description to the destructive color; `aria-invalid` on the control styles its border and ring and tells assistive tech. `FieldError` accepts `errors` (an array of `{ message }`, deduplicated, rendered as a list when there are several) or plain children.

**react-hook-form + zod.** One `Controller` per field and `fieldState.invalid` drives both attributes. Snippet: `snippets/rhf-zod-field.tsx`; official `registry/examples/form-rhf-demo.tsx`, `form-rhf-complex.tsx`, guide `reference/guides/forms/react-hook-form.official.md`.

**TanStack Form.** Same markup; invalid = `field.state.meta.isTouched && !field.state.meta.isValid`, and pass `field.state.meta.errors` to `FieldError`. Snippet: `snippets/tanstack-field.tsx`; official `registry/examples/form-tanstack-demo.tsx`.

**Grouped choices.** `FieldSet` + `FieldLegend` around checkboxes or a `RadioGroup`; `FieldContent` + `FieldTitle` for a switch row with a description. Snippet: `snippets/fieldset-choices.tsx`; official `registry/examples/field-fieldset.tsx`, `field-choice-card.tsx`, `field-switch.tsx`.

**Responsive settings layout.** Set `orientation="responsive"` on each Field and rely on the `@container/field-group` on `FieldGroup`: stacked on narrow containers, label beside control from the `@md` container size up (`registry/examples/field-responsive.tsx`).

**Inside a dialog.** See `reference/components/dialog/snippets/form-in-dialog.tsx`: the form goes inside `DialogContent`.

## 4. Styling & customization

- **Orientation** via `orientation` on Field (`vertical` default, `horizontal`, `responsive`); `fieldVariants` in `api.md`.
- **Error and disabled states** come from attributes, not props: `data-invalid` on Field for errors; `data-disabled` on Field (plus `disabled` on the control) dims the label via `group-data-[disabled=true]/field` (official usage: `registry/showcase/field-example.tsx`). Do not hand-color labels red or gray.
- **Label width in horizontal rows:** give `FieldLabel` a fixed width (`className="w-24 shrink-0"`) when several horizontal fields must align.
- **Legend size:** `variant="label"` on `FieldLegend` renders it at label size for sub-groups.
- **Visually hidden label:** keep `FieldLabel` and add `className="sr-only"`; never drop the label.
- **Slots** (`data-slot="field"`, `field-label`, `field-content`, `field-group`, …) let parents restyle children without touching the ui file.
- **Tokens:** `--destructive` (error), `--muted-foreground` (description), `--border`/`--ring` via the controls (`reference/theming/tokens.md`).
- **RTL:** the RTL set is `components/ui-rtl/field.tsx`, used by `registry/examples/field-rtl.tsx`.

## 5. Extending

- **Domain wrappers.** Compose a `TextField` (label + input + description + error) once and reuse it everywhere instead of repeating markup or editing `components/ui/field.tsx`. Snippet: `snippets/labeled-input-wrapper.tsx` (generates an id with `React.useId()` so the label always targets the input).
- **Library adapters.** Write a thin adapter per form library (`RhfTextField`, `TanstackTextField`) that maps library state to `data-invalid` / `aria-invalid` / `errors`; keep Field markup identical across libraries.
- **New controls.** Any control works inside Field as long as it accepts `id` and `aria-invalid`. For a custom control, forward both.
- **Edit the ui file only** for global spacing or typography changes; everything else is a className or a wrapper.

## 6. Accessibility

- `Field` renders `role="group"`; `FieldSet`/`FieldLegend` give native fieldset semantics to related controls.
- `FieldLabel` is a `<label>`: always set `htmlFor` to the control's `id` (or nest the control in the label for choice cards).
- `FieldError` renders `role="alert"`, so new errors are announced. Render it only when there is an error.
- `aria-invalid` belongs on the control; `data-invalid` on Field is visual only.
- To also link the help text, add `aria-describedby` on the control pointing at an `id` you put on `FieldDescription` / `FieldError`; Field does not wire it automatically.

## 7. Pitfalls

- **Only `data-invalid` set.** Symptom: red label, but the input border stays neutral and screen readers say nothing. Fix: add `aria-invalid` on the control too.
- **Raw `div` + `space-y-*` layouts.** Breaks the official spacing, orientation and state rules. Fix: `FieldGroup` + `Field` (official skill rule).
- **Missing `htmlFor`/`id` pair.** Clicking the label does not focus the input and the control has no accessible name. Fix: matching ids, or `React.useId()` in wrappers.
- **Raw `Input` inside `InputGroup`.** Fix: `InputGroupInput` (official rule in `.claude/skills/shadcn/rules/forms.md`).
- **Passing a string to `errors`.** `errors` expects `Array<{ message?: string } | undefined>`; for a plain string use children (`<FieldError>Message</FieldError>`) or wrap it: `errors={[{ message }]}`.
- **Radix-era form wrappers.** Old shadcn `Form`/`FormField`/`FormItem` components (react-hook-form context wrappers) are not part of this Base UI set (the upstream `form` registry entry has no files). Fix: Field + Controller, as in `snippets/rhf-zod-field.tsx`.
- **zod major version.** The official form demos are written for zod 3 (`reference/VERSIONS.md`); zod 4 renamed some APIs (e.g. `required_error`). Match the target project's zod major.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/field.json` (the item also contains `label` and `separator`). Manual fallback: [deps.md](deps.md).
- [ ] Add the controls you use (`input.json`, `select.json`, `checkbox.json`, …) the same way.
- [ ] For library integration, install from the npm mirror on the versions in `reference/VERSIONS.md`: `react-hook-form`, `@hookform/resolvers`, `zod` (or `@tanstack/react-form`).
- [ ] Tokens `--destructive`, `--muted-foreground`, `--border`, `--ring` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/field.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
