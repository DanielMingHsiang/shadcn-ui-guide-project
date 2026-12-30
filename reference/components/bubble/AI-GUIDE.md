---
component: bubble
category: AI
primitive: none
related: [message, message-scroller, attachment, code-block, collapsible, tooltip, popover]
authored: true
---

# Bubble — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/bubble.tsx`

## 1. When to use

Use **Bubble** for the framed surface of a chat message: user text, short assistant replies, quoted replies, suggestion chips, error bubbles, reactions. The official chat rule: message surfaces are `Bubble` + `BubbleContent`, never a styled `div` (`.claude/skills/shadcn/rules/chat.md` → "Message surfaces use Bubble"). Bubble is only the surface; avatar, name, timestamp, footer actions and row alignment belong to **Message** (`reference/components/message/docs.official.md`).

Composition: `Bubble` (`variant`, `align`) › `BubbleContent` (optional `render`) › `BubbleReactions` (`side`, `align`); consecutive bubbles from one sender in a `BubbleGroup`.

| Need | Use instead / in addition |
|---|---|
| Avatar, header, timestamp, footer, row alignment | Message (`Message` › `MessageContent` › `Bubble`) |
| Scrolling thread with stick-to-bottom | MessageScroller |
| Code or tool output inside a reply | CodeBlock (`registry/examples/code-block-chat.tsx`) |
| File or image in a message | Attachment |
| Long-form assistant text (markdown) | `variant="ghost"` bubble (`registry/examples/bubble-markdown.tsx`) |
| System note / divider ("Today", "Agent joined") | Marker |

## 4. Styling & customization

- **Variants** (`registry/examples/bubble-variants.tsx`): `default` (primary, usually the current user), `secondary` (neutral), `muted`, `tinted` (derived from `--primary` with relative oklch), `outline`, `ghost` (unframed, no padding, full width), `destructive` (failed/error). Colors are applied to the direct `BubbleContent` child through `*:data-[slot=bubble-content]:…`; override per use with `className` on `BubbleContent`.
- **Alignment.** `align="end"` on `Bubble` sets `self-end`. Inside a `Message` with `align="end"` the bubble aligns itself via `group-data-[align=end]/message:self-end`, so set alignment on the Message in chat UIs (`docs.official.md` → Alignment note). `BubbleGroup` has no `align`; set it on each Bubble (`registry/examples/bubble-group-demo.tsx`).
- **Width.** Bubbles size to content up to `max-w-[80%]`; `ghost` removes the cap.
- **Interactive bubbles.** `BubbleContent` uses `useRender`; `render={<button type="button" onClick={…} />}` or `render={<a href="…" />}` gives a focus ring and hover color per variant (`registry/examples/bubble-link-button.tsx`). No `nativeButton` prop exists or is needed.
- **Reactions.** `BubbleReactions` is absolutely positioned on the bubble edge (`side="bottom"` default, `side="top"`; `align="end"` default, `align="start"`). It overlaps the next row, so give the list a larger gap (the reactions demo uses `gap-12`; `registry/examples/bubble-reactions.tsx`). The `ring-card` ring assumes a `--card` page background; change `ring-*` if the thread sits on another color.
- **Show more / metadata.** Compose with Collapsible (`registry/examples/bubble-collapsible.tsx`), Tooltip (`registry/examples/bubble-tooltip.tsx`), Popover (`registry/examples/bubble-popover.tsx`); triggers use `render`, not `asChild`.
- **Tokens:** `--primary`, `--primary-foreground`, `--secondary`, `--secondary-foreground`, `--muted`, `--background`, `--border`, `--destructive`, `--card`, `--ring` (`reference/theming/tokens.md`).
- **RTL:** reactions use physical `left-3`/`right-3`; RTL variant `components/ui-rtl/bubble.tsx`.

## 7. Pitfalls

- **Variant colors do not apply.** Cause: `BubbleContent` wrapped in another element, so it is no longer a direct child of `Bubble`. Fix: keep `BubbleContent` directly inside `Bubble`; put wrappers inside the content.
- **`<Message role="user">` does nothing.** The official docs mention a `role` prop on Message, but the installed `components/ui/message.tsx` aligns with `align` ("start" | "end"); `role` is just the DOM attribute. Fix: `<Message align="end">` for the current user. Check the installed file in the target project.
- **`<BubbleContent asChild><a/></BubbleContent>`.** Radix habit. Fix: `render={<a href="…" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Clickable `div` bubble.** Fix: render a real `<button type="button">` or `<a>` via `render` so it is focusable and announced correctly.
- **Reactions read as random emoji.** Fix: `role="img"` + descriptive `aria-label` on `BubbleReactions` for display-only reactions; real Buttons with `aria-label` for interactive ones (`docs.official.md` → Labeling Reactions).
- **Reactions overlap the next message.** Cause: default list gap. Fix: larger gap between rows.
- **Copying `bubble-link-button.tsx` / `bubble-reactions.tsx` and nothing appears on click.** They call sonner's `toast()`. Fix: switch to `toast.add` from `@/components/ui/toast` (see `reference/components/toast/AI-GUIDE.md`) or add sonner deliberately.
- **Hand-rolled alignment** (`ml-auto`, `justify-end` wrappers). Fix: `align` on Message/Bubble.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/bubble.json`. For full chat UIs also add `message.json`, `message-scroller.json`, `attachment.json`, `code-block.json` the same way. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`. Demo-only extras (`streamdown`, `shiki`, `sonner`, `lucide-react`) only if you copy those demos.
- [ ] Tokens above exist in the target CSS (`reference/theming/tokens.md`); `tinted` needs a browser with relative oklch color syntax.
- [ ] No provider required (Tooltip compositions need `TooltipProvider` at the root).
- [ ] The target's existing `components/ui/bubble.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
