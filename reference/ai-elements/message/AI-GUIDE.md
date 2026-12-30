---
component: ai-elements/message
category: AI Elements
primitive: none
related: [message, bubble, tooltip, button, code-block, marker, trace]
authored: true
---

# Message (AI Elements) — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: no single file; a composition of `components/ui/message.tsx`, `components/ui/bubble.tsx`, `components/ui/tooltip.tsx`, `components/ui/button.tsx` (see deps.md)

AI Elements are **patterns, not components**: you copy the composition. Upstream previews use the `base-rhea` style; this repo renders them with `base-nova` (same structure and props, slightly different look).

## 1. When to use

Use the **Message** pattern for one turn of an AI conversation: the person's text as a muted Bubble on the end side, the agent's reply as markdown (no bubble) on the start side, with ghost icon actions under each (Copy, Good/Bad response, Retry; Copy/Edit for the person). Official demo: `registry/examples/message-pattern.tsx`. The layout primitive is the `Message` component (`reference/components/message/AI-GUIDE.md`); this guide is about the AI turn built on it.

| Need | Use instead |
|---|---|
| Just the row layout (avatar, header, footer, alignment) for any chat | Message component |
| The thread of turns with scrolling | AI Elements Chat (`reference/ai-elements/chat/AI-GUIDE.md`) |
| Reasoning / tool steps inside the reply | Trace inside `MessageContent`, before the text |
| "Thinking…" before the first token | Marker with `role="status"` + Spinner (or a running TraceLine) |
| A divider/checkpoint between turns | Marker separator |

## 2. Anatomy

```text
Message align="end"                       person's turn
└── MessageContent className="gap-2"
    ├── Bubble align="end" variant="muted" › BubbleContent   text
    └── MessageFooter                     Copy · Edit (aligned to the end side)

Message                                   agent's turn (align="start" default)
└── MessageContent className="gap-2"
    ├── (Trace …)                         optional steps
    ├── Markdown / <p>                    reply, NO bubble
    └── MessageFooter className="px-0"    Copy · Good · Bad · Retry
        └── MessageAction = Tooltip › TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label />}
```

- `MessageAction` is not an export of any ui file: it is a local helper in the demo. Copy it (or use `snippets/message-actions.tsx`).
- The demo renders markdown with `registry/_support/components/markdown.tsx` (Streamdown, fenced code routed to CodeBlock with line numbers and a copy button). Copy that file into the project if you need markdown; it is not a registry item.

## 3. Patterns

**Branch on role** (official "AI SDK" section). `message.role === "user"` → bubble; otherwise reply + footer. Retry calls `regenerate({ messageId: message.id })` from `useChat`. Snippet: `snippets/ai-sdk-turn.tsx` (offline scripted chat via `@shadcn/helpers/ai-sdk`, no API key; Thinking marker while empty).

```tsx
const { messages, regenerate } = useChat({ transport })
<Button variant="ghost" size="icon-sm" aria-label="Retry" onClick={() => regenerate({ messageId: message.id })}>
  <RefreshCcwIcon />
</Button>
```

**Actions as a reusable set.** Copy writes `navigator.clipboard.writeText(text)` and swaps to a check for 2 s; Good/Bad are toggles with `aria-pressed`; persist feedback yourself (e.g. send it to your API keyed by `message.id`). Snippet: `snippets/message-actions.tsx` (`MessageAction`, `AssistantActions`, `UserActions`).

**Edit the person's turn.** Edit puts the text back in the field; resending replaces that turn and drops later ones (with `useChat`: `setMessages(messages.slice(0, index))` then `sendMessage({ text })`). Snippet: `snippets/edit-user-turn.tsx` (with a block-start "Editing…" addon in the InputGroup).

**Hide actions while streaming.** Render the footer only when the turn is done (`!(busy && message === messages.at(-1))`); copying half a reply is a bug report waiting to happen.

## 4. Styling & customization

- **Person bubble**: Bubble muted variant + `align="end"` on both Message and Bubble. Other Bubble variants (`default`, `secondary`, `tinted`, `outline`, `ghost`, `destructive`) are for human chat or errors.
- **Reply** sits directly in `MessageContent`; set `className="gap-2"` on it so footer and text are close. The footer under the reply gets `className="px-0"` (no bubble to align with).
- **Action buttons**: Button ghost variant, icon-sm size, icons without size classes (`.claude/skills/shadcn/rules/icons.md`); pressed state via `fill-current` on the icon (demo).
- **Markdown typography** comes from the Markdown component, not from Message; keep code in CodeBlock, not `<pre>`.
- **Tokens**: `--muted` (bubble), `--muted-foreground` (footer), `--popover` (tooltip) (`reference/theming/tokens.md`).

## 5. Extending

- **Own a `ChatMessage` component** in the target (e.g. components/chat/chat-message.tsx) that takes a `UIMessage` and renders parts (text, reasoning, tools) plus actions; reuse it in every thread. See `reference/ai-elements/chat/snippets/chat-thread.tsx` for the parts walker.
- **Avatars / names** for multi-agent threads: add `MessageAvatar` and `MessageHeader` (component guide).
- **Attachments on the person's turn**: render file parts as Attachment chips in `MessageContent` above the bubble (`registry/examples/message-attachment.tsx`).
- **Branching / versions** (previous/next answer): keep your own map of alternatives per `message.id`; render a small ButtonGroup in the footer.
- **Migrating from AI SDK Elements `message.tsx`**: use the prompt in `docs.official.md` (rename imported shadcn parts, e.g. `MessageRoot`, to avoid clashing exports; MessageActions → MessageFooter; MessageAction → ghost icon Button in a Tooltip).

## 6. Accessibility

- Every icon-only action has `aria-label` (the demo passes the tooltip label); toggles expose `aria-pressed`.
- Copy feedback changes the label ("Copied") so screen readers hear the result.
- Streaming placeholders use `role="status"` (Marker) so "Thinking" is announced; the thread's `aria-busy` (Chat) prevents token-by-token announcements.
- Tooltips are hover/focus hints only; never put the only copy of information in them.

## 7. Pitfalls

- **Assistant reply in a filled bubble.** Not the AI Elements look and halves the reading width. Fix: text directly in `MessageContent`.
- **Person's actions on the wrong side.** Cause: `align="end"` missing on `Message`. Fix: set it; `MessageFooter` follows it.
- **Tooltip trigger nested button / Radix-era `asChild`.** Symptom: `<button>` inside `<button>`, hydration warning. Fix: `<TooltipTrigger render={<Button … />}>icon</TooltipTrigger>` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **`navigator.clipboard` undefined.** Cause: insecure context (plain http on a LAN IP). Fix: serve via localhost/https or guard the call.
- **Retry regenerates the wrong turn.** Cause: calling `regenerate()` without `messageId` regenerates the last assistant message. Fix: pass `{ messageId: message.id }`.
- **Copy button copies markdown syntax.** Expected: the demo copies the raw reply. If you need plain text, strip markdown before writing.
- **Feedback lost on reload.** Toggles are local state in the demo. Persist them.

## 8. Offline integration checklist

- [ ] Install the ui items (all exist in `public/r/`): `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/message.json http://127.0.0.1:4319/r/bubble.json http://127.0.0.1:4319/r/tooltip.json http://127.0.0.1:4319/r/button.json` (exact command in [deps.md](deps.md)); add `marker.json` / `spinner.json` / `code-block.json` if used.
- [ ] npm packages from the mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; markdown: `streamdown`, `shiki`; AI wiring: `ai`, `@ai-sdk/react`, and `@shadcn/helpers` for the offline mock (no API key needed).
- [ ] Tokens `--muted`, `--muted-foreground`, `--popover` exist (`reference/theming/tokens.md`).
- [ ] Files with actions/hooks start with `"use client"` (Vite: ignore the directive).
- [ ] Root `TooltipProvider` recommended (shared tooltip delay; starters include it).
- [ ] Existing `components/ui/*` in the target were not overwritten; diff first (`reference/target-project-snippet.md`).
