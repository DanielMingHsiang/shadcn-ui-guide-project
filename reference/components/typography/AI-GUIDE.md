---
component: typography
category: Data display
primitive: none
related: [card, table, kbd, separator]
authored: true
---

# Typography — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: none (no ui file; class recipes in `registry/examples/typography-*.tsx`)

## 1. When to use

**Typography is not a component.** shadcn ships no typography styles and no typography ui file (nothing under components/ui); the docs page is a set of Tailwind class recipes for `h1`–`h4`, `p`, `blockquote`, lists, tables, inline code, lead, large, small and muted text (`docs.official.md`). Copy the classes onto native elements, or wrap them once in your own components. There is no `@tailwindcss/typography` plugin in this repo, so `prose` classes do nothing unless the target installs it.

| Need | Use instead |
|---|---|
| Titles inside a card | `CardTitle` / `CardDescription` (already styled) |
| Data tables with rows/actions | Table / Data Table |
| Keyboard shortcuts | Kbd |
| Code blocks with highlighting | CodeBlock (`components/ui/code-block.tsx`), not inline `code` classes |
| Callout box | Alert |

Official recipes: `registry/examples/typography-h1.tsx`, `typography-h2.tsx`, `typography-h3.tsx`, `typography-h4.tsx`, `typography-p.tsx`, `typography-blockquote.tsx`, `typography-table.tsx`, `typography-list.tsx`, `typography-inline-code.tsx`, `typography-lead.tsx`, `typography-large.tsx`, `typography-small.tsx`, `typography-muted.tsx`; full page `typography-demo.tsx`; RTL (logical properties) `typography-rtl.tsx`. For content you cannot style element-by-element (rendered Markdown, CMS HTML), `snippets/prose.tsx` applies the same recipes through descendant selectors.

## 4. Styling & customization

- **Core recipes** (from the demos): h1 `scroll-m-20 text-4xl font-extrabold tracking-tight text-balance`; h2 `scroll-m-20 border-b pb-2 text-3xl font-semibold tracking-tight first:mt-0`; h3 `scroll-m-20 text-2xl font-semibold tracking-tight`; h4 `scroll-m-20 text-xl font-semibold tracking-tight`; p `leading-7 [&:not(:first-child)]:mt-6`; lead `text-xl text-muted-foreground`; large `text-lg font-semibold`; small `text-sm leading-none font-medium`; muted `text-sm text-muted-foreground`.
- **Inline code:** `relative rounded bg-muted px-[0.3rem] py-[0.2rem] font-mono text-sm font-semibold`.
- **Blockquote / list:** `mt-6 border-l-2 pl-6 italic`; `my-6 ml-6 list-disc [&>li]:mt-2`. The RTL demo uses logical equivalents (`border-s-2 ps-6`, `ms-6`, `text-start`); prefer those in new code.
- **`scroll-m-20`** on headings keeps anchor targets clear of a sticky header; adjust to your header height.
- **Fonts.** Body text uses `--font-sans`; components such as `CardTitle` and `EmptyTitle` use `font-heading` (`--font-heading`, mapped to `--font-sans` in this repo's `app/globals.css`). Load fonts locally: this repo imports `@fontsource-variable/geist` in `app/layout.tsx` (works the same in Vite's `main.tsx`); `next/font/local` is the Next.js-only alternative. Never `next/font/google` offline.
- **Colors.** Only tokens: `text-foreground`, `text-muted-foreground`, `bg-muted`, `text-primary` for links (`.claude/skills/shadcn/rules/styling.md`).
- **Reuse.** Wrap recipes as small components (`H1`, `Lead`, `Muted`) or a container like `snippets/prose.tsx`; use `cn()` to merge caller classes.

## 7. Pitfalls

- **Importing `@/components/ui/typography`.** Symptom: module not found. Cause: no such registry item. Fix: native elements + recipe classes, or your own wrapper (`snippets/prose.tsx`).
- **Using `prose` without the plugin.** Symptom: no styling. Fix: install `@tailwindcss/typography` from the mirror (and register it with `@plugin` in the global CSS), or use `snippets/prose.tsx`.
- **Heading classes on the wrong level.** Styling a `div` like an `h2` loses document outline. Fix: correct heading element, then style.
- **`space-y-*` for paragraph rhythm.** The recipes use `[&:not(:first-child)]:mt-6` on `p`; for containers prefer `flex flex-col gap-*` (`.claude/skills/shadcn/rules/styling.md`).
- **Physical margins in RTL.** `ml-6` / `border-l-2` sit on the wrong side in RTL. Fix: logical `ms-6` / `border-s-2` as in `registry/examples/typography-rtl.tsx`.
- **Remote font links.** Google Fonts `<link>` or `next/font/google` fail offline. Fix: local font files.

## 8. Offline integration checklist

- [ ] Install: nothing to add from the local registry (no `typography` item in `public/r`); copy recipe classes from the demos. Manual fallback: [deps.md](deps.md) (only `cn`).
- [ ] Packages: `cn` (or the target's `@/lib/utils` `cn`) for wrappers; `@tailwindcss/typography` only if you choose the plugin route.
- [ ] Tokens `--foreground`, `--muted`, `--muted-foreground`, `--primary`, `--border`, and `--font-sans` / `--font-heading` in the `@theme` block (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Your own typography wrappers in the target were not overwritten (`reference/target-project-snippet.md`).
