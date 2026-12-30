---
component: textarea
category: Form
primitive: none
related: [field, input, input-group, label]
authored: true
---

# Textarea — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/textarea.tsx`

## 1. When to use

Use **Textarea** for multi-line free text: comments, bios, messages, descriptions. It is a plain styled `<textarea>` (no Base UI primitive) and goes inside a `Field` like every control (`reference/components/field/AI-GUIDE.md`).

| Need | Use instead |
|---|---|
| Single line of text | Input |
| Toolbar, counter, file chip or send button attached to the box (chat composer, code box) | InputGroup + `InputGroupTextarea` + `InputGroupAddon` (block-start / block-end) |
| Auto-resizing with a max height, inside an InputGroup | A third-party autosize textarea with `data-slot="input-group-control"` (`registry/examples/input-group-custom.tsx`) |
| AI chat prompt with attachments and submit | AI Elements PromptInput (`reference/ai-elements/prompt-input/`) |

Official demos: `registry/examples/textarea-field.tsx` (label + description), `textarea-disabled.tsx`, `textarea-invalid.tsx`, `textarea-button.tsx` (textarea + button below), all states in `registry/showcase/textarea-example.tsx`.

## 4. Styling & customization

- **Auto-grow is built in:** the ui file uses `field-sizing-content` with `min-h-16`, so the box grows with its content (CSS `field-sizing`, no JS). Cap growth with `className="max-h-48"` (it then scrolls), or fix the height with `className="field-sizing-fixed h-32"`. The native `rows` attribute only matters when content sizing is off.
- **Resize handle:** the native one stays; remove it with `className="resize-none"` (InputGroupTextarea already does this).
- **States:** `aria-invalid` (destructive border + ring) and `disabled` on the textarea, plus `data-invalid` / `data-disabled` on the parent Field (official `textarea-invalid.tsx`, `textarea-disabled.tsx`).
- **Text size:** `text-base` below `md`, `md:text-sm` from `md` up, same as Input.
- **Slot:** `data-slot="textarea"` for parent selectors.
- **Tokens:** `--input`, `--ring`, `--destructive`, `--muted-foreground` (placeholder) (`reference/theming/tokens.md`).
- **RTL:** `components/ui-rtl/textarea.tsx`, used by `registry/examples/textarea-rtl.tsx`.

## 7. Pitfalls

- **Raw `Textarea` inside `InputGroup`.** Symptom: double border, ring on the inner box only. Fix: `InputGroupTextarea` (`.claude/skills/shadcn/rules/forms.md`).
- **Box never grows, or grows forever.** Cause: `field-sizing-content` is CSS-only (no JS fallback) and has no maximum. Fix: add `max-h-*` for a cap; for engines without `field-sizing` use an autosize library (`react-textarea-autosize` is in this repo's `package.json`, used by `registry/examples/input-group-custom.tsx`).
- **`rows` seems ignored.** Cause: content sizing overrides it. Fix: `field-sizing-fixed` when you need an exact `rows` height.
- **Clicking an InputGroup addon does not focus the textarea.** Cause: `InputGroupAddon` focuses the group's `input` element only (see `components/ui/input-group.tsx`). Fix: none needed for buttons; for clickable text, add your own `onClick` that focuses the textarea.
- **Invalid styling only on Field.** Fix: `aria-invalid` on the Textarea too.
- **Character limits.** `maxLength` silently stops input; also show a counter in `FieldDescription` so users know why.
- **Radix-era `FormItem` / `FormControl` wrappers.** Symptom: imports fail. Cause: the old react-hook-form `form` wrappers are not part of this Base UI set. Fix: Field + `Controller` (`reference/components/field/AI-GUIDE.md` → Pitfalls).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/textarea.json` (ships only `components/ui/textarea.tsx`); add `field.json` for the layout. Manual fallback: [deps.md](deps.md).
- [ ] Package from the npm mirror: `cn` (the item's only dependency).
- [ ] Tokens `--input`, `--ring`, `--destructive`, `--muted-foreground` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required. Components holding the value in state need `"use client"` in Next.js; Vite ignores it.
- [ ] An existing customized `components/ui/textarea.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
