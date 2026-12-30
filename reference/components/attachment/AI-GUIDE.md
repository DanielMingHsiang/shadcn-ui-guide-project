---
component: attachment
category: AI
primitive: none
related: [bubble, message, code-block, item, dialog, progress, spinner]
authored: true
---

# Attachment — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/attachment.tsx`

## 1. When to use

Use **Attachment** for a file or image chip: files queued in a chat composer, files attached to a message, an upload list. It shows media (icon or image), name, metadata, upload state (`idle` | `uploading` | `processing` | `error` | `done`, default `done`) and icon actions. The official chat rule requires it for attachments instead of `Item` or a custom card (`.claude/skills/shadcn/rules/chat.md` → "Attachments use Attachment"). Plain markup on top of Button and `useRender`; no client JS of its own.

Composition (`docs.official.md`): `Attachment` › `AttachmentMedia` › `AttachmentContent` (`AttachmentTitle`, `AttachmentDescription`) › `AttachmentActions` (`AttachmentAction`…) › optional `AttachmentTrigger`; several in an `AttachmentGroup`.

| Need | Use instead |
|---|---|
| Generic list row with title/description/actions (settings, contacts) | Item |
| Large image gallery | Carousel or a grid of images |
| Determinate upload progress bar | Progress inside your own row; Attachment only shows a shimmer plus text such as "Uploading · 64%" |
| Code or tool output | CodeBlock |
| Drop zone itself | A styled `label`/`input type="file"`; Attachment shows the files after selection |

## 4. Styling & customization

- **Size:** `size` = `default` | `sm` | `xs` (`registry/examples/attachment-sizes.tsx`). **Orientation:** `orientation="vertical"` stacks media above content and makes media full width; use it with images (`registry/examples/attachment-image.tsx`).
- **Image media.** `AttachmentMedia variant="image"` with a bare `<img>` child (object-cover, square). Images render at 60% opacity unless the state is `done` or `idle`. Use local or object URLs; offline projects must not use remote image URLs (placeholders: `/placeholders/image.svg`).
- **State styling** comes from `data-state` on the root: `idle` gets a dashed border, `uploading`/`processing` shimmer the title, `error` turns border/media/description destructive. Put a `Spinner` in the media while uploading (`registry/examples/attachment-states.tsx`).
- **Whole-card click.** `AttachmentTrigger` is an `absolute inset-0 z-10` button behind the actions (`z-20`). Use it as the `render` target of a Dialog trigger, or render it as a link (`docs.official.md` → Trigger; `registry/examples/attachment-trigger.tsx`). It uses `useRender`, not the Base UI Button, so rendering an `<a>` needs no `nativeButton` prop. It defaults to `type="button"` only when no `render` is given.
- **Actions.** `AttachmentAction` is a Button defaulting to `variant="ghost"` and `size="icon-xs"`; pass any Button props.
- **Group.** `AttachmentGroup` is a horizontally scrolling, snapping row with `scroll-fade-x` edge fade; children do not shrink.
- **Width.** Horizontal attachments are `w-fit min-w-40`; in a list pass `className="w-full"` as the demos do.
- **CSS utilities.** `shimmer` and `scroll-fade-x` come from `shadcn/tailwind.css`; `scrollbar-none` is a Tailwind v4 utility. Without the shadcn CSS import, uploading titles do not shimmer and the group has no fade.
- **Tokens:** `--card`, `--card-foreground`, `--muted`, `--muted-foreground`, `--destructive`, `--ring`, `--foreground` (`reference/theming/tokens.md`).
- **Data-driven wrapper:** `snippets/composer-attachments.tsx` maps an upload object (File, state, progress, object-URL preview) to one `FileAttachment`, with retry/remove and `URL.revokeObjectURL` cleanup.
- **RTL:** vertical actions use physical `right-3`; RTL variant `components/ui-rtl/attachment.tsx`.

## 7. Pitfalls

- **Actions cannot be clicked once a trigger is added.** Cause: custom actions placed outside `AttachmentActions` (no `z-20`), so the `inset-0` trigger covers them. Fix: keep every button inside `AttachmentActions`.
- **`<DialogTrigger asChild><AttachmentTrigger/></DialogTrigger>`.** Radix habit. Fix: `<DialogTrigger render={<AttachmentTrigger aria-label="Preview …" />} />` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Unlabeled controls.** Icon-only actions and the trigger have no text. Fix: `aria-label` naming the action and the file ("Remove sales.pdf"), as `docs.official.md` → Accessibility requires.
- **Error shown only by color.** Fix: put the reason in `AttachmentDescription` ("Upload failed. Try again.").
- **Image preview looks faded.** Cause: images are dimmed while `state` is `uploading`/`processing`/`error`. Fix: set `state="done"` when finished (default is `done`, so an omitted state is fine).
- **Memory leak with object URLs.** Fix: `URL.revokeObjectURL` when an attachment is removed or the composer unmounts.
- **Horizontal group not keyboard-scrollable** for purely presentational chips. Fix: `tabIndex={0}`, `role="group"` and an `aria-label` on `AttachmentGroup` (`docs.official.md` → Keyboard scrolling).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/attachment.json` (contains `button`). Add `spinner.json` for upload states and `dialog.json` for previews the same way. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`; `lucide-react` for file icons.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`, `scroll-fade-x`) and defines the tokens above (`reference/theming/tokens.md`).
- [ ] No provider required. Upload logic lives in your client component (`"use client"` in Next.js; nothing in Vite).
- [ ] The target's existing `components/ui/attachment.tsx` / `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
