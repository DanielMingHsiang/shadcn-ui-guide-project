---
component: toggle
category: Selection
primitive: "@base-ui/react/toggle"
related: [toggle-group, switch, checkbox, button]
authored: true
---

# Toggle — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/toggle.tsx`

## 1. When to use

Use **Toggle** for a single two-state button whose pressed state is part of the UI: Bold in an editor toolbar, "show grid", bookmark, mute. It is a `<button aria-pressed>`, applied immediately, not a form field.

| Need | Use instead |
|---|---|
| Several related toggles, or one choice among several buttons | ToggleGroup (`multiple` for independent toggles) |
| A setting that is on/off (preferences, permissions) | Switch |
| A boolean submitted with a form | Checkbox |
| A one-shot action (no pressed state) | Button |

## 4. Styling & customization

- **Variants** (`toggleVariants`, `api.md`): `variant="default"` (transparent) or `"outline"` (bordered, `registry/examples/toggle-outline.tsx`); `size="sm"` (h-7), `"default"` (h-8), `"lg"` (h-9) (`registry/examples/toggle-sizes.tsx`).
- **State.** Uncontrolled `defaultPressed`, or controlled `pressed` + `onPressedChange(pressed, eventDetails)`.
- **Pressed style.** Base UI always sets `aria-pressed` ("true"/"false") and adds `data-pressed` only when on (`node_modules/@base-ui/react/toggle/ToggleDataAttributes.d.ts`); the shipped class is `aria-pressed:bg-muted`. Customize with `className="data-pressed:bg-primary data-pressed:text-primary-foreground"`; Tailwind's `aria-pressed:` variant matches `aria-pressed="true"` only.
- **Icon + text.** Put the icon before the text (`registry/examples/toggle-text.tsx`); icons are sized by `[&_svg:not([class*='size-'])]:size-4`. The size variants also tighten padding when a child has `data-icon="inline-start"` / `"inline-end"` (`has-data-[icon=inline-start]:pl-2`).
- **Reuse the look elsewhere.** `toggleVariants({ variant, size })` gives the class string for custom elements; ToggleGroup items use it too.
- **Slot.** `data-slot="toggle"`. Tokens: `--muted`, `--foreground`, `--input`, `--ring`, `--destructive` (`reference/theming/tokens.md`). RTL: `components/ui-rtl/toggle.tsx`, `registry/examples/toggle-rtl.tsx`.

## 7. Pitfalls

- **`data-[state=on]:` classes never apply.** Radix attribute; `toggle.tsx` still lists `data-[state=on]:bg-muted` but Base UI never sets it. Fix: `data-pressed:` or `aria-pressed:` (`reference/official-skills/migrate-radix-to-base/disclosure.md` → toggle).
- **`onPressedChange` typed as `(pressed: boolean) => void` breaks wrappers that forward it.** Base UI adds a second `eventDetails` argument; accept and ignore it.
- **Icon-only toggle without a name.** Fix: `aria-label="Toggle bold"`; the official demo does this (`registry/examples/toggle-demo.tsx`).
- **`asChild`.** Fix: `render={<a href="…" />}` plus `nativeButton={false}` for non-button elements (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Using Toggle for a persisted setting.** It exposes pressed/not pressed (`aria-pressed`), not on/off switch semantics. Fix: Switch for settings.
- **Hand-rolled exclusive toggles.** Several Toggles with shared state reimplement ToggleGroup badly (no roving focus). Fix: ToggleGroup.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/toggle.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`; `lucide-react` for icons.
- [ ] Tokens `--muted`, `--foreground`, `--input`, `--ring` exist (`reference/theming/tokens.md`).
- [ ] No provider required (`"use client"` file; Vite: no change).
- [ ] The target's existing `components/ui/toggle.tsx` was not overwritten (ToggleGroup imports `toggleVariants` from it); diff a customized file first (`reference/target-project-snippet.md`).
