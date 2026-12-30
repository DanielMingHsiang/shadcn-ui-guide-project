---
component: alert
category: Feedback
primitive: none
related: [toast, alert-dialog, card, empty]
authored: true
---

# Alert — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/alert.tsx`

## 1. When to use

Use **Alert** for an in-page callout that stays visible until the condition goes away: a form-level submit error, "your trial ends in 3 days", "read-only mode", a deprecation notice. Plain markup (no Base UI primitive, no client JS), so it works in Server Components.

Composition (`docs.official.md` → Composition): `Alert` › icon (optional, first child) › `AlertTitle` › `AlertDescription` › `AlertAction` (optional, pinned top-right). Variants: `default`, `destructive` (`registry/examples/alert-destructive.tsx`).

| Need | Use instead |
|---|---|
| Transient confirmation after an action ("Saved") | Toast (`reference/components/toast/AI-GUIDE.md`) |
| User must confirm before continuing | AlertDialog |
| Error for a single input | `FieldError` inside a `Field` |
| Nothing to show yet (empty list, no results) | Empty |
| Generic content container | Card |

## 4. Styling & customization

- **Icon.** Put a lucide icon as the first child (`<InfoIcon />`, no size classes); the root switches to a two-column grid when it has a direct `svg` child (`has-[>svg]:grid-cols-[auto_1fr]`) and sizes it to `size-4`. Icon rules: `.claude/skills/shadcn/rules/icons.md`.
- **Action.** `AlertAction` is `absolute top-2 right-2`, and the root adds `pr-18` when an action is present. Use a small button (Button size xs or sm, as in `registry/examples/alert-action.tsx`); a wide action overlaps the text.
- **Custom tones (warning, success, info).** There are only two variants. Add classes on `Alert` as the docs show (`registry/examples/alert-colors.tsx`: `border-amber-200 bg-amber-50 text-amber-900 dark:…`). If the tone repeats, make a wrapper (`WarningAlert`) instead of adding a cva variant to the ui file.
- **Description color.** `AlertDescription` is `text-muted-foreground`; `destructive` overrides it to `text-destructive/90`. With custom tones, also override the description (for example `*:data-[slot=alert-description]:text-amber-800`), otherwise it stays grey.
- **Links** inside title/description are underlined automatically (`[&_a]:underline`).
- **Slots:** `data-slot="alert" | "alert-title" | "alert-description" | "alert-action"`.
- **Tokens:** `--card`, `--card-foreground`, `--muted-foreground`, `--destructive`, `--foreground` (`reference/theming/tokens.md`).
- **RTL:** `AlertAction` and the padding are physical (`right-2`, `pr-18`); use `components/ui-rtl/alert.tsx` (`registry/examples/alert-rtl.tsx`).

## 7. Pitfalls

- **Screen reader announces every static callout on page load.** Cause: `Alert` always renders `role="alert"`. Fix: for permanent, non-urgent notices pass `role="status"` (or `role="note"`); the prop overrides the default because props are spread last. Keep `role="alert"` for errors that appear in response to an action.
- **Icon is huge or misaligned.** Cause: icon wrapped in a `span`/`div` (the grid rules target a direct `svg` child) or given `size-*`/`mr-2` classes. Fix: icon as a bare direct child, no sizing classes.
- **Title or description lines up under the icon.** Cause: extra wrapper `div` around title + description. Fix: keep `AlertTitle` and `AlertDescription` as direct children; the title uses `group-has-[>svg]/alert:col-start-2`.
- **Using Alert as a toast** (rendered conditionally for 3 s with a timer). Fix: use Toast.
- **Using `variant="destructive"` for warnings.** It reads as failure. Fix: custom amber classes (above).
- **Radix-era copy** with `AlertTitle asChild`: there is no `render`/`asChild` on these parts; they are plain `div`s. Wrap content inside instead.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/alert.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `class-variance-authority`, `cn`; `lucide-react` for the icons the demos use; `button.json` if you use `AlertAction` with a Button.
- [ ] Tokens `--card`, `--card-foreground`, `--muted-foreground`, `--destructive` exist in the target CSS (`reference/theming/tokens.md`).
- [ ] No provider required; no `"use client"` needed.
- [ ] The target's existing `components/ui/alert.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
