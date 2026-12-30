---
component: empty
category: Data display
primitive: none
related: [card, table, data-table, avatar, input-group, skeleton, alert]
authored: true
---

# Empty — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/empty.tsx`

## 1. When to use

Use **Empty** whenever a region has nothing to show yet: no projects, no search results, an empty inbox, a 404 body, a table with zero rows. It centers media + title + description and an optional content row of actions (buttons, an input, a link). The official rule is to use it instead of custom empty-state markup (`.claude/skills/shadcn/rules/composition.md` → Empty states use Empty component).

Composition: `Empty` › `EmptyHeader` (› `EmptyMedia`, `EmptyTitle`, `EmptyDescription`) + `EmptyContent`.

| Need | Use instead |
|---|---|
| Data is still loading | Skeleton (or Spinner); show Empty only after the load finished with zero items |
| An error happened (request failed) | Alert with a retry action, or Empty with error wording and a retry button |
| A short "no results" line in a dropdown/command list | the list's own empty slot (e.g. `CommandEmpty`) |
| Onboarding with several steps | a Card with content, not Empty |

Official demos: `registry/examples/empty-demo.tsx`, `empty-outline.tsx`, `empty-background.tsx`, `empty-avatar.tsx`, `empty-avatar-group.tsx`, `empty-input-group.tsx` (404 with search), `empty-card.tsx` (unreferenced in the docs); all variants in `registry/showcase/empty-example.tsx`. Inside a table: `reference/components/data-table/snippets/reusable-data-table.tsx`.

## 4. Styling & customization

- **Outline.** The root has `border-dashed` but no border width; add `border` to show it (`registry/examples/empty-outline.tsx` uses `className="border border-dashed"`).
- **Background.** Add a `bg-*` utility such as `bg-muted/30` (with `h-full` to fill the parent) on `Empty` (`registry/examples/empty-background.tsx`); `rounded-xl` is built in.
- **Height.** `Empty` is `flex-1` with `p-6`; inside a flex column it fills remaining space. Give it a fixed height (`min-h-64`) or less padding (`py-8`) in tables and cards.
- **Media.** `EmptyMedia variant="icon"` draws a `size-8` muted tile and sizes unsized SVGs to `size-4`; `variant="default"` is transparent, for an Avatar, AvatarGroup or illustration (`registry/examples/empty-avatar.tsx`, `empty-avatar-group.tsx`).
- **Text.** `EmptyTitle` is `font-heading text-sm font-medium`; `EmptyDescription` is muted `text-sm/relaxed` and styles nested links (underline, primary on hover). Both center with `text-balance`; `EmptyHeader` and `EmptyContent` cap width at `max-w-sm`.
- **Actions.** `EmptyContent` stacks children in a column with `gap-2.5`; for side-by-side buttons pass `className="flex-row justify-center gap-2"` (`registry/examples/empty-demo.tsx`) or wrap them in a `flex gap-2` div (`registry/examples/empty-card.tsx`).
- **Slots.** `empty`, `empty-header`, `empty-icon` (note: `EmptyMedia` uses `data-slot="empty-icon"`, plus `data-variant`), `empty-title`, `empty-description`, `empty-content`.
- **Tokens.** `--muted`, `--muted-foreground`, `--foreground`, `--primary` (description link hover) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/empty.tsx`, demo `registry/examples/empty-rtl.tsx`.

## 7. Pitfalls

- **Empty during loading.** Symptom: "No projects" flashes before data arrives. Fix: render Skeleton while loading; Empty only for a finished, zero-length result.
- **Targeting `[data-slot=empty-media]`.** Nothing matches. Cause: the slot is `empty-icon`. Fix: `*:data-[slot=empty-icon]:…`.
- **Expecting a border.** `border-dashed` alone draws nothing. Fix: add `border`.
- **`EmptyTitle` is a `div`.** For a page-level empty state (404) the page still needs a real heading; put an `<h1>` inside `EmptyTitle` or elsewhere on the page.
- **Link buttons.** A Button rendered as `<a>` inside `EmptyContent` also needs nativeButton set to false (`registry/examples/empty-demo.tsx`, `empty-card.tsx`; `.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Icon sizing classes.** `className="size-6"` on the icon inside `EmptyMedia variant="icon"` overrides the tile layout. Fix: no size class, or switch to the `default` variant for custom art.
- **Empty in a table without `colSpan`.** Fix: one row, one `TableCell` spanning all visible columns.
- **Tabler icons in demos.** Several official demos (`empty-demo.tsx`, `empty-outline.tsx`, `empty-background.tsx`, `empty-rtl.tsx`) import `@tabler/icons-react` (listed in deps.md). If the target uses lucide only, swap to the lucide equivalent (`.claude/skills/shadcn/rules/icons.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/empty.json`. Demos also use `button.json`, `avatar.json`, `input-group.json`, `kbd.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `class-variance-authority`, `cn`; demos add `@base-ui/react`, `lucide-react` (and `@tabler/icons-react` only if you keep those demos as-is).
- [ ] Tokens `--muted`, `--muted-foreground`, `--foreground`, `--primary`, and `--font-heading` in the `@theme` block (`reference/theming/tokens.md`).
- [ ] No provider required; plain markup, server-safe.
- [ ] Existing customized `components/ui/empty.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
