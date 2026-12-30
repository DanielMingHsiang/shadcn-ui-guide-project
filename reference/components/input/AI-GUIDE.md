---
component: input
category: Form
primitive: "@base-ui/react/input"
related: [field, input-group, textarea, input-otp, native-select, select, combobox, button-group, label]
authored: true
---

# Input — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/input.tsx`

## 1. When to use

Use **Input** for a single-line text value: name, email, URL, number, search, file. It is the Base UI `Input` primitive (a native `<input>`) with shadcn styling, and it always sits inside a `Field` with a `FieldLabel` (`reference/components/field/AI-GUIDE.md`, rule file `.claude/skills/shadcn/rules/forms.md`).

| Need | Use instead |
|---|---|
| Icon, prefix/suffix text, button or spinner inside the box | InputGroup + `InputGroupInput` (never Input inside InputGroup) |
| Multi-line text | Textarea |
| One-time / verification code split into boxes | InputOTP |
| Pick from a fixed list | Select, or NativeSelect (no JS); Combobox when searchable |
| Input and buttons attached side by side as one unit | ButtonGroup (`registry/examples/input-button-group.tsx`) |
| Date | DatePicker (Calendar + Popover) |

Official demos: field and group layout `registry/examples/input-field.tsx`, `input-fieldgroup.tsx`; states `input-disabled.tsx`, `input-invalid.tsx`, `input-required.tsx`; `input-file.tsx`; inline search with a button `input-inline.tsx`; side-by-side `input-grid.tsx`; full form `input-form.tsx`; blocks `registry/blocks/login-01/` … `signup-05/`.

## 4. Styling & customization

- **No variants and no shadcn props** (`api.md`): everything is a native input attribute plus `className`. Height is `h-8`, radius `rounded-lg`, text `text-base` below `md` and `text-sm` from `md` up. Override with `className="h-10"` etc.
- **States come from attributes:** `aria-invalid` gives the destructive border and ring; `disabled` dims and blocks pointer events. Pair them with `data-invalid` / `data-disabled` on the parent Field so the label changes too (official `input-invalid.tsx`, `input-disabled.tsx`).
- **Focus ring:** `focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50`. Do not add `outline-*` classes; restyle with `focus-visible:` utilities.
- **File input:** `type="file"` is styled through `file:` utilities in the ui file (`registry/examples/input-file.tsx`).
- **Slot:** `data-slot="input"`; target it from a parent (`*:data-[slot=input]:h-10`) instead of editing the ui file.
- **Tokens:** `--input` (border, dark background tint), `--ring`, `--destructive`, `--muted-foreground` (placeholder), `--foreground` (`reference/theming/tokens.md`).
- **RTL:** `components/ui-rtl/input.tsx`, used by `registry/examples/input-rtl.tsx`.

## 7. Pitfalls

- **Raw `Input` inside `InputGroup`.** Symptom: double border and two focus rings. Cause: Input brings its own border/ring. Fix: `InputGroupInput` (`.claude/skills/shadcn/rules/forms.md`).
- **Absolutely positioned icon or button over an Input.** Symptom: text runs under the icon, the click target overlaps the field. Fix: InputGroup + `InputGroupAddon` (`reference/components/input-group/AI-GUIDE.md`).
- **`onValueChange` on the shadcn Input.** Symptom: TypeScript error. Cause: Base UI `Input` has `onValueChange`, but the wrapper is typed as `React.ComponentProps<"input">` (`api.md`: Base UI props none). Fix: use `onChange={(e) => setValue(e.target.value)}`.
- **Only the Field is marked invalid.** Symptom: red label, neutral border, nothing announced. Fix: `aria-invalid` on the Input and `data-invalid` on Field (both are required, `.claude/skills/shadcn/rules/forms.md`).
- **Label not linked.** Symptom: clicking the label does not focus the input; no accessible name. Fix: `FieldLabel htmlFor` equals the Input `id` (use `React.useId()` in wrappers; see `reference/components/field/snippets/labeled-input-wrapper.tsx`).
- **Placeholder used as the label.** It disappears while typing and is not a reliable name. Keep a `FieldLabel` (add `className="sr-only"` if it must be hidden).
- **Controlled without a handler.** Symptom: React warns and the field is read-only. Fix: pass `onChange` with `value`, or use `defaultValue` for uncontrolled; with react-hook-form spread `field` from `Controller` (`reference/components/field/snippets/rhf-zod-field.tsx`).
- **Spacing with `space-y-*` divs.** Fix: `FieldGroup` + `Field`.
- **Radix-era `FormItem` / `FormControl` wrappers.** Symptom: imports fail. Cause: the old react-hook-form `form` wrappers are not part of this Base UI set. Fix: Field + `Controller` (`reference/components/field/AI-GUIDE.md` → Pitfalls).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/input.json` (the item ships only `components/ui/input.tsx`). Add `field.json` for the label/description layout. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn` (the ui file imports `cn` from the `cn` package).
- [ ] Tokens `--input`, `--ring`, `--destructive`, `--muted-foreground`, `--foreground` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Next.js: no `"use client"` is needed to render Input; a component that holds its value in state does need it. Vite: ignore the directive.
- [ ] An existing customized `components/ui/input.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
