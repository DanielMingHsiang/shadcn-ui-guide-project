---
component: hover-card
category: Overlay
primitive: "@base-ui/react/preview-card"
related: [tooltip, popover, avatar]
authored: true
---

# Hover Card — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/hover-card.tsx`

## 1. When to use

Use **HoverCard** to preview what is behind a link before the user follows it: a user profile behind an @mention, a repo card, a document summary (`registry/examples/hover-card-demo.tsx`). It wraps Base UI **PreviewCard**. The trigger renders an `<a>` and the card opens on hover or focus. The content is a sighted-mouse enhancement: the link itself must still work.

| Need | Use instead |
|---|---|
| A short text label for an icon or button | Tooltip |
| Interactive content (inputs, buttons the user must reach) | Popover (opens on click; `openOnHover` exists too) |
| Information users must see on touch devices | Inline text, or a Popover opened by tap |
| A list of actions | DropdownMenu |

Anatomy: `HoverCard` (Root, owns open state) › `HoverCardTrigger` (an `<a>`) + `HoverCardContent` (portal + positioner + popup). Only three exports. There is no arrow, header or close part.

## 4. Styling & customization

- **Delays live on the trigger**, not the root: `delay` (Base UI default 600 ms) and `closeDelay` (default 300 ms) on `HoverCardTrigger`. The official demo uses `delay={10} closeDelay={100}`.
- **Placement.** `side` (default `bottom`), `align` (default `center`), `sideOffset` (default `4`), `alignOffset` (default `4` in this wrapper) on `HoverCardContent`. All sides: `registry/examples/hover-card-sides.tsx`. Logical `side="inline-start"` / `"inline-end"` follow text direction.
- **Size and layout.** Default `w-64 p-2.5 rounded-lg`. Set the layout on the content itself, e.g. `className="flex w-80 gap-3"`, with an Avatar plus text column. Keep it short. It is a preview, not a page.
- **Trigger look.** The default trigger is an unstyled `<a>`. Give it an href, or render a link-styled Button as the demo does: `render={<Button variant="link" />}`. With Next.js, render a Link with `render={<Link href="/u/ada" />}` (Vite/React Router: the router's `<Link to>`).
- **State selectors.** `data-open` / `data-closed`, `data-side`, `data-align` on the popup. Enter and exit use `data-open:animate-in … data-closed:animate-out`.
- **Slots / tokens.** `data-slot="hover-card-content"`, `hover-card-trigger`. Colors use `--popover`, `--popover-foreground` and `--foreground` (ring) (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/hover-card-rtl.tsx`, `components/ui-rtl/hover-card.tsx`.

## 7. Pitfalls

- **Radix `openDelay` / `closeDelay` on the root.** Symptom: TypeScript error or no effect. Cause: in Base UI the delays moved to the trigger, and `openDelay` was renamed `delay`. Fix: `<HoverCardTrigger delay={200} closeDelay={150}>` (`reference/official-skills/migrate-radix-to-base/overlays.md`).
- **`asChild` on the trigger.** Use `render` (`.claude/skills/shadcn/rules/base-vs-radix.md`). The trigger is a link, so there is no `nativeButton` prop on it.
- **Trigger without a destination.** Symptom: keyboard users focus the trigger, Enter does nothing, and screen readers announce a link that goes nowhere. Fix: give the trigger a real href or route. The card only supplements it.
- **Buttons or forms inside the card.** Symptom: touch users can never reach them. Cause: hover opening is mouse-only (`mouseOnly: true` in `PreviewCardTrigger`), so on touch the card only opens through focus. Fix: move interactive content to a Popover.
- **Radix `data-[state=open]` selectors.** Use `data-open:` / `data-closed:` instead.
- **Remote avatar URLs in previews.** They break offline. Use local assets such as `/placeholders/avatar.svg` plus `AvatarFallback`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/hover-card.json` (only `components/ui/hover-card.tsx`). Add `avatar.json` / `button.json` the same way if your card uses them. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`.
- [ ] Tokens `--popover`, `--popover-foreground` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/hover-card.tsx` was not overwritten. Diff first (`reference/target-project-snippet.md`).
