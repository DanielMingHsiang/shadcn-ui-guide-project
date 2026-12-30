---
component: avatar
category: Data display
primitive: "@base-ui/react/avatar"
related: [item, badge, dropdown-menu, empty, hover-card]
authored: true
---

# Avatar — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/avatar.tsx`

## 1. When to use

Use **Avatar** for a person's or entity's picture with a text/icon fallback: user menus, comment authors, member lists, assignees. Base UI Avatar tracks the image loading status and shows `AvatarFallback` until the image has loaded (and permanently if it errors). Add `AvatarBadge` for a presence/status dot and `AvatarGroup` + `AvatarGroupCount` for stacked participants.

Always include `AvatarFallback` (official rule: `.claude/skills/shadcn/rules/composition.md` → Avatar always needs AvatarFallback).

| Need | Use instead |
|---|---|
| A product/content image (not a person) | plain `<img>`, `AspectRatio`, or `ItemMedia variant="image"` |
| A text status label ("Admin", "Online") | Badge |
| A row with avatar + name + actions | Item with the Avatar inside `ItemMedia` |
| Profile preview on hover | HoverCard wrapping the Avatar trigger |

Official demos: `registry/examples/avatar-demo.tsx`, `avatar-basic.tsx`, `avatar-badge.tsx`, `avatar-badge-icon.tsx`, `avatar-group.tsx`, `avatar-group-count.tsx`, `avatar-group-count-icon.tsx`, `avatar-size.tsx`, `avatar-dropdown.tsx` (avatar as a menu trigger); all variants in `registry/showcase/avatar-example.tsx`. In blocks: `registry/blocks/dashboard-01/components/nav-user.tsx`.

## 4. Styling & customization

- **Size.** `size`: `sm` (`size-6`), `default` (`size-8`), `lg` (`size-10`), exposed as `data-size`. Badge, fallback text and `AvatarGroupCount` follow it via `group-data-[size=…]/avatar:` / `group-has-data-[size=…]/avatar-group:` (`registry/examples/avatar-size.tsx`). Custom sizes: `className="size-12"` on `Avatar`, but then the badge uses the `default` rules.
- **Shape.** Root, image and fallback are `rounded-full`, plus an `after:` pseudo-element border (`after:border-border`, `mix-blend-darken` / dark `mix-blend-lighten`). For square avatars override all three (`rounded-lg` on `Avatar`, `AvatarImage`, `AvatarFallback`) and `after:rounded-lg`.
- **Badge.** `AvatarBadge` is absolutely positioned bottom-right with `bg-primary` and a `ring-background` cut-out; recolor with `className` (the docs show a green example; prefer a theme token, `.claude/skills/shadcn/rules/styling.md`). Icons inside are hidden at `sm` size (`registry/examples/avatar-badge-icon.tsx`).
- **Group.** `AvatarGroup` overlaps children with `-space-x-2` and gives each `data-slot="avatar"` a `ring-2 ring-background`; `AvatarGroupCount` renders "+3" or an icon at matching size (`registry/examples/avatar-group-count.tsx`).
- **Fallback timing.** `delay` on `AvatarFallback` (ms, default 0) avoids a fallback flash on fast connections.
- **Loading state.** `AvatarImage` exposes `data-loading` / `data-error` and calls `onLoadingStatusChange(status)` with `"idle" | "loading" | "loaded" | "error"`. Set `keepMounted` when the image must stay mounted and load in place (Base UI: required for `loading="lazy"` or optimized image components such as `next/image`).
- **Tokens.** `--muted`, `--muted-foreground` (fallback), `--border` (outline), `--primary` / `--primary-foreground` (badge), `--background` (rings) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/avatar.tsx`, demo `registry/examples/avatar-rtl.tsx`.

## 7. Pitfalls

- **No fallback.** Symptom: an empty circle while loading or when the URL 404s. Fix: always render `AvatarFallback` with initials or an icon.
- **Radix `delayMs`.** Symptom: TypeScript error, fallback shows immediately. Fix: rename to `delay` (`reference/official-skills/migrate-radix-to-base/display-misc.md` → avatar).
- **`asChild` on Avatar parts.** Fix: `render` (Base UI); the Avatar root is a `span` by default.
- **Avatar as a menu trigger.** Wrap with the trigger's `render`, not the other way round: `<DropdownMenuTrigger render={<Button variant="ghost" size="icon" className="rounded-full" />}><Avatar>…</Avatar></DropdownMenuTrigger>` (`registry/examples/avatar-dropdown.tsx`). A bare `Avatar` as trigger is not a button and gets no focus ring.
- **Remote avatar URLs offline.** The upstream docs use `https://github.com/shadcn.png`; offline builds must use local files (`/placeholders/avatar.svg` here) or user uploads served by your app.
- **Missing `alt`.** `AvatarImage` is an `<img>`; give it `alt` (the person's name), or `alt=""` if the name is printed next to it.
- **Raw-color badges.** `bg-green-600` fails in themes; prefer tokens or a custom CSS variable.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/avatar.json`. The dropdown demo also needs `button.json` and `dropdown-menu.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`; demos add `lucide-react`, `class-variance-authority`.
- [ ] Local placeholder image (e.g. copy `public/placeholders/avatar.svg`) instead of remote URLs.
- [ ] Tokens `--muted`, `--muted-foreground`, `--border`, `--primary`, `--primary-foreground`, `--background` (`reference/theming/tokens.md`).
- [ ] No provider required. The ui file is `"use client"` (Base UI tracks image status in state).
- [ ] Existing customized `components/ui/avatar.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
