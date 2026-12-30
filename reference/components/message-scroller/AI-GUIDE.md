---
component: message-scroller
category: AI
primitive: "@shadcn/react/message-scroller"
related: [message, bubble, marker, trace, scroll-area]
authored: true
---

# Message Scroller — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/message-scroller.tsx`

## 1. When to use

Use **MessageScroller** for any scrolling conversation transcript: AI chat, support chat, group chat, an agent log. It anchors each new turn near the top, follows streamed output only while the reader is at the live edge, reopens saved threads at the last turn, keeps the reader's place when older history is prepended, and jumps to any message. The official skill makes it mandatory for threads (`.claude/skills/shadcn/rules/chat.md` → "Scrollable threads use MessageScroller").

It owns scroll only. Messages, AI state, transport and persistence stay in your code (`useChat`, a store, a server).

| Need | Use instead |
|---|---|
| A generic scrollable panel (sidebar list, long form, code) | ScrollArea or a plain `overflow-y-auto` div |
| A huge non-chat list (10k+ rows) | A virtualizer on a plain element (see Extending → Virtualization for chat) |
| One message row (avatar, header, footer, alignment) | Message (`reference/components/message/AI-GUIDE.md`) |
| The colored message surface | Bubble |
| "Today" divider / "Sarah joined" note inside the thread | Marker, wrapped in a MessageScrollerItem |
| The whole AI chat composition (thread + prompt) | AI Elements Chat (`reference/ai-elements/chat/AI-GUIDE.md`) |

## 2. Anatomy

From `docs.official.md` → Composition and the installed source:

```text
MessageScrollerProvider        headless root: scroll state + behavior props (no DOM)
└── MessageScroller            styled frame: relative flex size-full min-h-0 overflow-hidden
    ├── MessageScrollerViewport   the scroll element: role="region", aria-label="Messages", tabIndex 0
    │   └── MessageScrollerContent  the transcript: role="log", aria-relevant="additions", flex-col gap-6
    │       └── MessageScrollerItem   ONE per row (message, marker, typing row, "load earlier" row)
    └── MessageScrollerButton    jump to end (default) or start; inert when nothing to scroll to
```

- Behavior props live on different parts: `autoScroll`, `defaultScrollPosition`, `scrollPreviousItemPeek`, `scrollMargin`, `scrollEdgeThreshold` on **Provider**; `preserveScrollOnPrepend` on **Viewport**; `messageId`, `scrollAnchor` on **Item**; `direction`, `behavior` on **Button**; `spacerClassName` on **Content**. Full tables: `reference/guides/react/message-scroller.official.md` → API Reference.
- Hooks (must be under the Provider, not necessarily inside the frame): `useMessageScroller` (`scrollToMessage`, `scrollToEnd`, `scrollToStart`), `useMessageScrollerVisibility` (`currentAnchorId`, `visibleMessageIds`), `useMessageScrollerScrollable` (`start`, `end`). All re-exported from `@/components/ui/message-scroller`.
- The styled file is a thin wrapper over `@shadcn/react/message-scroller` (namespace `MessageScroller.Provider/Root/Viewport/Content/Item/Button`). Not Base UI; only `MessageScrollerButton` renders a Base UI `Button` (via `render`).

## 3. Patterns

**Basic AI thread.** `MessageScrollerProvider autoScroll`, `scrollAnchor` on the person's row, `aria-busy` while streaming. The full composition with `useChat` and a scripted transport is `registry/examples/chat-demo.tsx`; the thread-only version is `registry/examples/message-scroller-streaming.tsx`. Streaming without AI deps: `snippets/streaming-custom-button.tsx`.

```tsx
<MessageScrollerProvider autoScroll>
  <MessageScroller>
    <MessageScrollerViewport>
      <MessageScrollerContent aria-busy={status === "streaming"}>
        {messages.map((m) => (
          <MessageScrollerItem key={m.id} messageId={m.id} scrollAnchor={m.role === "user"}>
            <Message align={m.role === "user" ? "end" : "start"}>…</Message>
          </MessageScrollerItem>
        ))}
      </MessageScrollerContent>
    </MessageScrollerViewport>
    <MessageScrollerButton />
  </MessageScroller>
</MessageScrollerProvider>
```

**Height.** The frame is `size-full`; it only scrolls if an ancestor has a bounded height (`h-svh flex flex-col` + `flex-1 min-h-0`, a card with `h-140`, etc.).

**Turn anchoring.** `scrollAnchor` is role-independent: anchor the user message in AI chat, or a Marker ("Marcus joined") in group chat (`registry/examples/message-scroller-group-chat.tsx`). Typing indicators and "load earlier" rows should not anchor. Context peek above an anchored turn: `scrollPreviousItemPeek` on the Provider (default 64, `registry/examples/message-scroller-previous-context.tsx`).

**Opening a saved thread.** `defaultScrollPosition="last-anchor"` (Provider default is `"end"`) opens at the last anchored turn and falls back to `"end"`; `"start"` for reading from the top (`registry/examples/message-scroller-opening-position.tsx`). Loading older history: prepend rows; `preserveScrollOnPrepend` (default `true`) keeps the visible row still. Snippet: `snippets/saved-transcript.tsx` (official: `registry/examples/message-scroller-load-history.tsx`).

**No flash on SSR reload.** With `"end"` / `"last-anchor"` the viewport carries `data-pending-scroll` (styled viewport is `invisible` until applied). For `"end"` with server-rendered messages only, add the inline script from `docs.official.md` → "Avoiding a Flash on Reload" next to the viewport, with an `id` and `suppressHydrationWarning` on the viewport. Never for `"last-anchor"` or client-fetched messages.

**Driving it from outside.** Search results, permalinks, an outline: `useMessageScroller().scrollToMessage(id, { align, behavior, scrollMargin })`. It returns `false` only when the row is not mounted and cannot be queued. Highlight the current turn with `useMessageScrollerVisibility().currentAnchorId`. Snippet: `snippets/jump-menu.tsx`; official `registry/examples/message-scroller-commands.tsx`, `registry/examples/message-scroller-visibility.tsx`.

**Entrance animation.** `motion.create(MessageScrollerItem)` and animate only transform/opacity; skip when reduced motion is preferred (`registry/examples/message-scroller-animation.tsx`, and the user row in `registry/examples/chat-demo.tsx`).

## 4. Styling & customization

- **Spacing/padding** go on `MessageScrollerContent` (`className="gap-4 px-8"`); it is `flex flex-col gap-6 min-h-full` by default. Do not pad the viewport, the scrollbar gutter lives there.
- **Viewport defaults**: `scroll-fade-b` (bottom fade, from `shadcn/tailwind.css`), `scrollbar-thin scrollbar-gutter-stable` (Tailwind v4.3 built-ins), `overscroll-contain`, and `data-pending-scroll:invisible`. Override per use with `className`, e.g. `scroll-fade-none`.
- **State attributes** for CSS: root and viewport get `data-scrollable` (`"start"`, `"end"`, `"start end"` or absent; query with `data-[scrollable~=end]:…`), `data-autoscrolling` during a programmatic jump to latest, `data-pending-scroll`. Items mirror `data-message-id` and `data-scroll-anchor`. Prefer these over `useMessageScrollerScrollable` for pure styling.
- **The button.** Default is a `secondary` / `icon-sm` Button centered at `bottom-4` with an arrow and sr-only "Scroll to end". Pass `variant`, `size`, `children`, or `direction="start"` (moves it to the top and rotates the svg). It hides itself with `data-[active=false]:opacity-0` + `inert`; never gate it behind your own state. Pill "Jump to latest" example: `snippets/streaming-custom-button.tsx`.
- **Rows**: `MessageScrollerItem` ships `[content-visibility:auto]` + `[contain-intrinsic-size:auto_10rem]`. If rows are much taller than 10rem on average, override the intrinsic size with `className` to reduce scrollbar jumps.
- **Tokens**: `--background`, `--foreground`, `--border`, `--muted` (button hover). See `reference/theming/tokens.md`. RTL: the button uses `inset-s-1/2` with `rtl:translate-x-1/2`.

## 5. Extending

- **Wrap, don't fork.** Build a `ChatThread` that maps your message type to rows (AI Elements Chat snippets do this: `reference/ai-elements/chat/snippets/`). Keep `components/ui/message-scroller.tsx` upstream-identical.
- **Custom jump control / status.** `useMessageScrollerScrollable()` returns `{ start, end }`; `end` stays `false` while follow-output holds the live edge. Build "N new messages" badges from it plus your own unread count (`registry/examples/message-scroller-scrollable.tsx`).
- **Outline / search.** `visibleMessageIds` (document order) + `scrollToMessage`. Visibility tracking only runs while something subscribes, and only rows with `messageId` participate.
- **Unstyled.** Use `MessageScroller.*` from `@shadcn/react/message-scroller` directly with your own markup; hide `[data-pending-scroll]` yourself (`reference/guides/react/message-scroller.official.md`).
- **Virtualization.** Rarely needed (hundreds to low thousands of turns are fine). If needed, pass a ref to `MessageScrollerViewport` as the virtualizer's scroll element and let the virtualizer own rows (`docs.official.md` → Virtualization). `@tanstack/react-virtual` is not in this repo's package.json; add it from the mirror.

## 6. Accessibility

- Viewport: focusable labelled region (`role="region"`, `aria-label="Messages"`, `tabIndex={0}`); pass your own `aria-label` for multiple threads on one page.
- Content: `role="log"` + `aria-relevant="additions"`, so new rows are announced, not every token. Set `aria-busy` while a turn streams to announce the finished row once.
- Button: a real `<button>`; when inactive it is `inert`, `tabIndex={-1}`, `data-active="false"`. Custom children need a text label (visible or sr-only).
- Status rows inside the thread ("Thinking…") use Marker or Trace with `role="status"`; do not add `aria-live` to the content yourself.

## 7. Pitfalls

- **Thread does not scroll / grows the page.** Cause: no bounded height on an ancestor. Fix: give the parent a height and `min-h-0` in flex layouts (Patterns → Height).
- **Anchoring, jump-to and prepend preservation do nothing.** Cause: rows rendered directly in `MessageScrollerContent`, or missing/unstable `messageId` (index keys). Fix: every direct child is a `MessageScrollerItem` with a stable id (`.claude/skills/shadcn/rules/composition.md` → Items always inside their Group).
- **View yanks to the bottom while the reader scrolls up.** Cause: hand-rolled `scrollTop = scrollHeight` in an effect, or a `useStickToBottom` hook alongside. Fix: delete it; use `autoScroll` (it yields on wheel, touch, keys, scrollbar drag).
- **Reply pushes the question off-screen immediately.** Cause: no `scrollAnchor` on the person's row. Fix: `scrollAnchor={m.role === "user"}`.
- **"useMessageScroller must be used within a MessageScroller."** Cause: a control using the hooks rendered outside `MessageScrollerProvider`. Fix: lift the Provider above both the frame and the external controls (`snippets/jump-menu.tsx`).
- **Headless (`@shadcn/react`) transcript jumps on load.** Cause: nothing hides `[data-pending-scroll]` (only the styled viewport has `data-pending-scroll:invisible`). Fix: add `visibility: hidden` for that attribute, scoped to the viewport id (`reference/guides/react/message-scroller.official.md`).
- **Hydration warning after adding the SSR scroll script.** Fix: `suppressHydrationWarning` on the viewport; use the script only with `"end"`.
- **Using ScrollArea for chat (Radix-era habit).** Symptom: no anchoring, no follow-output. Fix: MessageScroller. Customize `MessageScrollerButton` with `variant` / `size` / `children` or `render` (Base UI composition), never `asChild` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Animating row height/margin.** Fights positioning. Animate transform/opacity only.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/message-scroller.json` (brings `button`). Rows usually also need `message.json`, `bubble.json`, `marker.json`. Manual fallback: [deps.md](deps.md).
- [ ] npm packages from the mirror: `@shadcn/react`, `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`. Demos/AI wiring additionally: `ai`, `@ai-sdk/react`, `@shadcn/helpers`, `motion`.
- [ ] Global CSS imports `shadcn/tailwind.css` (provides `scroll-fade-*` and `shimmer`) and Tailwind is v4.3+ (`scrollbar-thin`, `scrollbar-gutter-stable` utilities); tokens `--background`, `--foreground`, `--border`, `--muted` (`reference/theming/tokens.md`).
- [ ] The file starts with `"use client"` (hooks + browser scroll). In Vite there is no directive; the file works unchanged.
- [ ] No app-level provider. `MessageScrollerProvider` goes around each thread (and its external controls).
- [ ] The target's existing `components/ui/message-scroller.tsx` / `button.tsx` were not overwritten; diff before replacing (`reference/target-project-snippet.md`).
