---
component: input-group
category: Form
primitive: none
related: [input, textarea, field, button, button-group, kbd, spinner, dropdown-menu, tooltip]
authored: true
---

# Input Group — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/input-group.tsx`

## 1. When to use

Use **InputGroup** whenever something lives *inside* the input border: a leading icon, a `https://` prefix, a `.com` suffix, a clear/copy/show-password button, a Kbd hint, a spinner, a dropdown, or a toolbar above/below a textarea. It is plain markup (no Base UI primitive) that draws one border and one focus ring around the control and its addons.

Composition (`docs.official.md` → Composition): `InputGroup` › `InputGroupInput` or `InputGroupTextarea` › `InputGroupAddon` (holding `InputGroupButton`, `InputGroupText`, icons, Kbd, Spinner). Wrap the whole InputGroup in a `Field` for label, help text and errors.

| Need | Use instead |
|---|---|
| Plain text field, nothing attached | Input |
| Buttons or selects *next to* the input, each with its own border | ButtonGroup (`registry/examples/input-button-group.tsx`) |
| Segmented code entry | InputOTP |
| Searchable list of options | Combobox (it uses InputGroup internally; do not rebuild it) |
| Full AI chat composer | AI Elements PromptInput (`reference/ai-elements/prompt-input/`) |

Official demos: alignment `registry/examples/input-group-inline-start.tsx`, `-inline-end.tsx`, `-block-start.tsx`, `-block-end.tsx`; `input-group-icon.tsx`, `-text.tsx`, `-button.tsx`, `-kbd.tsx`, `-dropdown.tsx` (DropdownMenuTrigger with `render={<InputGroupButton … />}`), `-spinner.tsx`, `-textarea.tsx`, `-custom.tsx` (react-textarea-autosize), `-label.tsx` and `-tooltip.tsx` (Label and Tooltip inside an addon); everything in `registry/showcase/input-group-example.tsx`.

Snippet: `snippets/password-input.tsx` — Field + working show/hide toggle + error state (official demos only show a static eye icon).

## 4. Styling & customization

- **Addon position:** the `align` prop on `InputGroupAddon`: `inline-start` (default), `inline-end` for InputGroupInput; `block-start`, `block-end` for InputGroupTextarea (`docs.official.md` → API Reference). Block addons switch the group to a column (`has-[>[data-align=block-*]]:flex-col`, `h-auto`). Add `className="border-t"` / `"border-b"` on a block addon for a divider; the variant adjusts padding for `.border-t`/`.border-b`.
- **Buttons:** `InputGroupButton` defaults to `variant="ghost"`, `size="xs"` and `type="button"`; sizes `xs`, `sm`, `icon-xs`, `icon-sm` (`inputGroupButtonVariants` in `api.md`). Icon-only buttons need `aria-label`.
- **Focus and error ring** live on the group: it watches `[data-slot=input-group-control]:focus-visible` and any `[data-slot][aria-invalid=true]` inside it. Put `aria-invalid` on the InputGroupInput/Textarea, not on the group; add `data-invalid` on the parent Field for the label.
- **Disabled:** `disabled` on the control dims the whole group (`has-disabled:opacity-50`).
- **Custom control** (third-party textarea, masked input): give it `data-slot="input-group-control"` and strip its own border/ring so the group handles focus (`registry/examples/input-group-custom.tsx`).
- **Height:** the group is `h-8` with a textarea or block addon switching to `h-auto`; change height on the group (`className="h-10"`), not on the inner input.
- **Tokens:** `--input`, `--ring`, `--destructive`, `--muted-foreground` (addon text) (`reference/theming/tokens.md`).
- **RTL:** `inline-start`/`inline-end` names are logical, but the installed classes are physical (`pl-2`, `pr-2`); use `components/ui-rtl/input-group.tsx` for RTL apps (`registry/examples/input-group-rtl.tsx`).

## 7. Pitfalls

- **Raw `Input`/`Textarea` inside the group.** Symptom: double border, ring on the inner element, group never shows focus. Fix: `InputGroupInput` / `InputGroupTextarea` (`.claude/skills/shadcn/rules/forms.md`).
- **Addon placed before the input in JSX.** Symptom: Tab order hits the addon button first; the docs warn focus management breaks. Fix: always render `InputGroupAddon` after the control and position it with `align` (`docs.official.md` → Align).
- **Inline align on a textarea (or block align on an input).** Symptom: cramped or misaligned layout. Fix: textarea ↔ `block-*`, input ↔ `inline-*`.
- **Addon button submits the form.** Not by default (`type="button"`). For a real submit button set `type="submit"` explicitly.
- **Absolute-positioned `Button` over an `Input`.** Fix: this component (`.claude/skills/shadcn/rules/forms.md` → Buttons inside inputs).
- **Click on addon text does nothing in a textarea group.** Cause: `InputGroupAddon`'s built-in `onClick` focuses the group's `input` element only, and ignores clicks on buttons. Passing your own `onClick` to the addon replaces that handler (it is spread after). Fix: focus the textarea yourself if needed.
- **Radix-era trigger inside an addon.** `DropdownMenuTrigger asChild` with a nested button does not work on Base UI; use the render prop with an InputGroupButton, as in `registry/examples/input-group-dropdown.tsx`. If the rendered element is not a `<button>`, also pass nativeButton false (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Error only on Field.** Group border stays neutral. Fix: `aria-invalid` on the control.
- **Tooltip in an addon (`registry/examples/input-group-tooltip.tsx`).** The tooltip docs require `TooltipProvider` at the app root; add it before using tooltips in addons.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/input-group.json` (the item also ships `button`, `input` and `textarea`). Add `field.json` for labels; `kbd.json`, `spinner.json`, `dropdown-menu.json`, `tooltip.json` only if you use them. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`; `lucide-react` for icons. `@tabler/icons-react`, `react-textarea-autosize` and `sonner` are only needed by some official demos.
- [ ] Tokens `--input`, `--ring`, `--destructive`, `--muted-foreground` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] Provider: none for InputGroup itself; `TooltipProvider` at the app root when addons contain tooltips (`reference/components/tooltip/docs.official.md`).
- [ ] Next.js: `components/ui/input-group.tsx` already starts with `"use client"`; Vite ignores it.
- [ ] Existing customized `input-group.tsx`, `button.tsx`, `input.tsx`, `textarea.tsx` in the target were not overwritten (diff first; `reference/target-project-snippet.md`).
