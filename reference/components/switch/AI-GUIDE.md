---
component: switch
category: Form
primitive: "@base-ui/react/switch"
related: [field, checkbox, toggle, toggle-group, label]
authored: true
---

# Switch — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/switch.tsx`

## 1. When to use

Use **Switch** for an on/off setting that takes effect immediately: notifications, dark mode, airplane mode, feature flags in a settings page. It is Base UI `Switch.Root` (`<span role="switch">` plus a hidden `<input>`) with a `Switch.Thumb`, and a shadcn `size` prop.

| Need | Use instead |
|---|---|
| Boolean that is only applied on form submit (accept terms) | Checkbox (`.claude/skills/shadcn/rules/forms.md`) |
| Pressed/unpressed toolbar button (bold, mute) | Toggle |
| Choose between named modes (light / dark / system) | ToggleGroup or RadioGroup |

Official demos: `registry/examples/switch-demo.tsx`, `-description.tsx` (FieldContent + FieldDescription beside the switch), `-choice-card.tsx` (FieldLabel card), `-disabled.tsx`, `-invalid.tsx`, `-sizes.tsx`; all in `registry/showcase/switch-example.tsx`; block `registry/blocks/sidebar-09/`. Settings rows with Field: `reference/components/field/snippets/fieldset-choices.tsx`.

## 4. Styling & customization

- **Size:** `size="default"` (32×18.4 px track, `size-4` thumb) or `size="sm"` (24×14 px, `size-3` thumb). The value is mirrored to `data-size`; target it with `data-[size=sm]:` (official `switch-sizes.tsx`).
- **State attributes:** `data-checked` / `data-unchecked` / `data-disabled` / `data-readonly` on root and thumb (migration file `reference/official-skills/migrate-radix-to-base/form-controls.md` → switch). Checked track = `bg-primary`, unchecked = `bg-input`; recolor with `className="data-checked:bg-emerald-600"`.
- **Disabled:** the ui file dims via `data-disabled:opacity-50`; pair `disabled` with `data-disabled` on the Field for the label.
- **Layout:** in a horizontal Field put the Switch before a short `FieldLabel`, or after `FieldContent` (title + description) in settings rows (`switch-description.tsx`).
- **Slots:** `data-slot="switch"`, `switch-thumb`.
- **Tokens:** `--primary`, `--input`, `--background` (thumb, light), `--primary-foreground` / `--foreground` (thumb, dark), `--ring`, `--destructive` (`reference/theming/tokens.md`).
- **RTL:** the thumb moves with `translate-x`, which does not flip; use `components/ui-rtl/switch.tsx` (`registry/examples/switch-rtl.tsx`).

## 7. Pitfalls

- **`data-[state=checked]:` classes do nothing.** Cause: Base UI uses `data-checked` / `data-unchecked`. Fix: `data-checked:` utilities.
- **`onChange` or `onClick` used to read the new value.** Fix: `onCheckedChange={(checked) => …}` (`checked: boolean`, plus `eventDetails` second argument).
- **Using a Switch inside a form that is submitted later.** It reads as "already saved". Fix: Checkbox for submit-time booleans, or persist the switch change immediately.
- **Form receives nothing when off.** Like a native checkbox, an unchecked switch submits no value. Fix: `uncheckedValue="off"` (or another string) when the server needs one.
- **No label / unlabeled switch.** Fix: `FieldLabel htmlFor` equals the Switch `id`, or `aria-label` for icon-only rows.
- **`asChild` / wrapping in a Button.** Fix: Switch is already the interactive element; for a custom element use the render prop (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Invalid styles on Field only.** Fix: `aria-invalid` on the Switch too (official `switch-invalid.tsx`).
- **Optimistic toggle never reverts on error.** Make it controlled (`checked` + `onCheckedChange`), update state first, and set it back if the save fails.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/switch.json` (ships only `components/ui/switch.tsx`); add `field.json` for rows and labels. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--primary`, `--primary-foreground`, `--input`, `--background`, `--foreground`, `--ring`, `--destructive` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required. The ui file starts with `"use client"` (Next.js); Vite ignores it.
- [ ] An existing customized `components/ui/switch.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
