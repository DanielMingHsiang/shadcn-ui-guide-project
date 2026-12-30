---
component: message
category: AI
primitive: none
related: [bubble, message-scroller, marker, trace, avatar, attachment]
authored: true
---

# Message — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/message.tsx`

## 1. When to use

Use **Message** for the layout of one conversation row: avatar, alignment, header (sender name), content, footer (time, status, actions). It is plain `div` markup with no primitive and no hooks. The visible surface inside it is a **Bubble**, and rows live in a **MessageScroller**. Official rule: `.claude/skills/shadcn/rules/chat.md` → "Message rows use Message".

```text
MessageGroup            consecutive rows from one sender (flex-col gap-2)
└── Message             align="start" (default, others) | "end" (current user); flex-row-reverse on end
    ├── MessageAvatar   bottom-aligned; shifts up when the row has a MessageFooter
    └── MessageContent  flex-col gap-2.5; on align="end" its data-slot children self-end
        ├── MessageHeader   sender name (stays start-aligned)
        ├── Bubble          the surface (variant, align)
        └── MessageFooter   status / actions (follows the row side)
```

| Need | Use instead |
|---|---|
| The colored bubble surface | Bubble + BubbleContent (never a `div` with `bg-primary`) |
| A complete AI turn (person bubble + markdown reply + copy/retry actions) | AI Elements Message (`reference/ai-elements/message/AI-GUIDE.md`) |
| The scrolling thread | MessageScroller |
| A system note or date divider between rows | Marker |
| Reasoning / tool steps of the assistant | Trace inside `MessageContent` |
| A file in the message | Attachment inside `MessageContent` (`registry/examples/message-attachment.tsx`) |

Official demos: `registry/examples/message-avatar.tsx`, `registry/examples/message-group.tsx`, `registry/examples/message-header-footer.tsx`, `registry/examples/message-actions.tsx`, `registry/examples/message-markdown.tsx` (unreferenced; markdown reply).

## 4. Styling & customization

- **Alignment**: only `align` on `Message`. It sets `data-align`, reverses the row, and makes `MessageContent` children `self-end`; `MessageFooter` gets `justify-end`. Also pass `align="end"` to the `Bubble` so its own surface aligns (as the official AI demos do).
- **Ghost replies**: when the Bubble uses the ghost variant (AI answer with no surface), header and footer drop their `px-3` automatically (`group-has-data-[variant=ghost]/message:px-0`).
- **Grouping**: in a `MessageGroup`, render an empty `MessageAvatar` on earlier rows so text stays aligned with the last row's avatar (`registry/examples/message-group.tsx`).
- **Avatar slot** is `min-w-8 rounded-full bg-muted`; put an `Avatar` with `AvatarFallback` inside (`.claude/skills/shadcn/rules/composition.md` → Avatar always needs AvatarFallback). Use local images such as `/placeholders/avatar.svg`, not remote URLs.
- **Width**: `Message` is `w-full min-w-0`; the Bubble caps itself at `max-w-[80%]`. Change width on the Bubble, not the row.
- **Slots**: `message-group`, `message`, `message-avatar`, `message-content`, `message-header`, `message-footer`. Base text is `text-sm`; header/footer are `text-xs text-muted-foreground`.
- **Tokens**: `--muted`, `--muted-foreground` (`reference/theming/tokens.md`); Bubble adds its own.

## 7. Pitfalls

- **Avatar floats above the bubble with nothing under it.** Cause: an empty `MessageFooter` is rendered; `MessageAvatar` applies `-translate-y-8` whenever a `message-footer` slot exists in the row. Fix: render `MessageFooter` only when it has content.
- **User bubble stays on the left.** Cause: `align="end"` on the Bubble only, or only on the Message with a custom wrapper hiding the `data-slot`. Fix: `align="end"` on `Message` (and on `Bubble`); keep shadcn parts as direct children of `MessageContent`.
- **Hand-rolled rows** (`flex gap-2` + `bg-muted rounded-2xl` divs). Fix: Message + Bubble (`.claude/skills/shadcn/rules/chat.md`).
- **Icon-only footer actions without names.** Fix: `aria-label` on each Button (and a Tooltip; see the AI Elements Message guide).
- **"Thinking…" placeholder as a bubble.** Fix: a `Marker` with `role="status"` and a `Spinner`, or a running `TraceLine`, inside `Message`.
- **Radix-era `asChild` on footer buttons wrapped in tooltips.** Fix: `<TooltipTrigger render={<Button … />}>` (`.claude/skills/shadcn/rules/base-vs-radix.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/message.json` and usually `http://127.0.0.1:4319/r/bubble.json` + `http://127.0.0.1:4319/r/avatar.json`. Manual fallback: [deps.md](deps.md).
- [ ] npm packages from the mirror: `cn` (Message itself); Bubble/Avatar add `@base-ui/react`, `class-variance-authority`. Markdown replies in demos use `streamdown` + `shiki`.
- [ ] Tokens `--muted`, `--muted-foreground` exist (`reference/theming/tokens.md`).
- [ ] No provider; no `"use client"` (pure markup, safe in Server Components and Vite alike). Footer tooltips work without a provider in Base UI; a root `TooltipProvider` (the starters include one) shares the delay so a row of action tooltips opens instantly after the first.
- [ ] The target's existing `components/ui/message.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
