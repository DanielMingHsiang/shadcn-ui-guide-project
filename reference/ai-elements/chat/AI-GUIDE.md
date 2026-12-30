---
component: ai-elements/chat
category: AI Elements
primitive: none
related: [message-scroller, message, bubble, input-group, trace, marker, empty]
authored: true
---

# Chat (AI Elements) — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: no single file; a composition of `components/ui/message-scroller.tsx`, `components/ui/message.tsx`, `components/ui/bubble.tsx`, `components/ui/input-group.tsx` (+ `trace`, `code-block`, `empty`, `dropdown-menu`, `tooltip` in the demo; see deps.md)

AI Elements are **patterns, not components**: there is nothing called `Chat` to import. You copy the composition into your own file. Upstream previews use the `base-rhea` style; this repo renders them with `base-nova`, so radii/spacing differ slightly from the website but the structure and props are identical.

## 1. When to use

Use the **Chat** pattern for a full conversation with an agent: a thread of turns in MessageScroller (the person's message is the scroll anchor, the reply streams below), and a Prompt Input field under it. State comes from AI SDK `useChat`; the UI is shadcn parts. Official rule: `.claude/skills/shadcn/rules/chat.md` ("A thread is those turns in MessageScroller…").

| Need | Use instead |
|---|---|
| Just the scroll behavior of a transcript | MessageScroller (`reference/components/message-scroller/AI-GUIDE.md`) |
| One turn with copy/retry actions | AI Elements Message (`reference/ai-elements/message/AI-GUIDE.md`) |
| Only the input field (attachments, send) | AI Elements Prompt Input (`reference/ai-elements/prompt-input/AI-GUIDE.md`) |
| One-click starter prompts | AI Elements Suggestion (`reference/ai-elements/suggestion/AI-GUIDE.md`) |
| Showing tool calls / reasoning inside a reply | Trace (`reference/components/trace/AI-GUIDE.md`) |
| Human-to-human messaging (no AI) | MessageScroller + Message + Bubble with your own data; no `useChat` |

## 2. Anatomy

The official demo `registry/examples/chat-demo.tsx`:

```text
MessageScrollerProvider (autoScroll in the docs usage)
├── header: title + reset Button (Tooltip, render={<Button/>})
├── thread area (flex-1 min-h-0)
│   ├── Empty (when messages.length === 0)
│   └── MessageScroller › Viewport › Content aria-busy={busy}
│       ├── MessageScrollerItem scrollAnchor (user; motion.create(...) for the slide-up)
│       │   └── Message align="end" › MessageContent › Bubble align="end" variant="muted" › BubbleContent
│       └── MessageScrollerItem (assistant)
│           └── Message › MessageContent
│               ├── Trace › ReasoningRow (TraceCollapsible) / ToolRow (TraceLine or TraceCollapsible + CodeBlock)
│               └── Markdown (Streamdown → CodeBlock)
│       MessageScrollerButton
└── form › InputGroup › InputGroupTextarea + InputGroupAddon align="block-end"
                         (DropdownMenu "+" menu, submit InputGroupButton)
```

- Data flow: `useChat({ messages, transport })` → `messages`, `sendMessage`, `setMessages`, `status` (`"submitted" | "streaming" | "ready" | "error"`), `stop`, `regenerate`, `error`.
- The demo's `Markdown` (`registry/_support/components/markdown.tsx`) is repo support code, not a registry item: copy it into your project (it uses `streamdown`, `@/hooks/use-highlighted-code`, and CodeBlock) or render text with `whitespace-pre-wrap`.

## 3. Patterns

**Offline scripted chat (no API key, no network).** `createChat()` from `@shadcn/helpers/ai-sdk` scripts turns (`.user()`, `.assistant(text | parts | ({ writer }) => …)`, `.sleep(ms)`); `chat.transport({ delayMs, fallback })` is a real AI SDK `ChatTransport`, so `useChat` goes through `submitted → streaming → ready` exactly as in production; `stop()` aborts. `chat.get(0)` = empty start, `chat.next(messages)` = the next scripted user message (the demo pre-fills the field with it). The demos import it via `registry/_support/lib/ai.ts` (a re-export plus `getMessageText`); in your project import `@shadcn/helpers/ai-sdk` directly. Full API: `reference/guides/helpers/ai-sdk.official.md`. Snippet: `snippets/scripted-chat.tsx` (thread + empty state + suggestions + stop + reset).

```tsx
const chat = createChat().user("Hi").assistant("Hello! No model involved.")
const transport = chat.transport({ fallback: "Script finished." }) // module scope
const { messages, sendMessage, status, stop } = useChat({ messages: chat.get(0), transport })
```

**Swapping in a real endpoint.** Change only the transport; the UI code stays identical. Snippet: `snippets/real-endpoint-chat.tsx`.

```tsx
import { DefaultChatTransport } from "ai"
const transport = new DefaultChatTransport({ api: "/api/chat" }) // '/api/chat' is also the default
const { messages, sendMessage, regenerate, status, error } = useChat({ transport })
sendMessage({ text }, { body: { model, effort } }) // body is merged into the POST JSON next to `messages`
```

```ts
// app/api/chat/route.ts (Next.js App Router). Pattern from the official Model Selector page.
import { convertToModelMessages, streamText, type UIMessage } from "ai"
import { openai } from "@ai-sdk/openai" // any AI SDK provider package; install it from the mirror

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json()
  const result = streamText({
    model: openai("gpt-5"),
    messages: await convertToModelMessages(messages), // async in ai v7
  })
  return result.toUIMessageStreamResponse()
}
```

The API key lives only on the server (provider env var, read by the provider package); the client never sees it. Provider packages are not in this repo's package.json. **Vite:** no route handlers; run any server endpoint that returns `toUIMessageStreamResponse()` and point `api` at it (or a dev proxy). Mock and real transports can coexist: pick one with an env flag for demos/tests.

**Mapping parts.** Branch on `message.role`; for the assistant, walk `message.parts`: `text` → prose/markdown; `reasoning` → `ReasoningRow`; `tool-<name>` / `dynamic-tool` → `ToolRow`; one Trace per run of step parts, a text part ends the run. Snippet: `snippets/chat-thread.tsx` (reusable `ChatThread` using `isToolUIPart` / `getToolName` from `ai`). Typed tools: pass one `UIMessage<Metadata, DataParts, Tools>` type to both `createChat<…>()` and `useChat<…>()` (as `chat-demo.tsx` does).

**Busy state.** `busy = status === "submitted" || status === "streaming"`; disable send, show Stop (`stop()`), set `aria-busy={busy}` on `MessageScrollerContent`. `status === "error"` → show `error.message` and `regenerate()`.

**Reset / new thread.** `setMessages(initialMessages)` (demo) or `setMessages([])`.

## 4. Styling & customization

- **Height** is the #1 layout issue: the thread wrapper must be `flex-1 min-h-0` inside a bounded column (`h-svh flex flex-col`, or a fixed `h-200` like the demo).
- **Thread padding** on `MessageScrollerContent` (`className="gap-6 px-8 py-0"` in the demo), never on the viewport.
- **User bubble**: `Bubble align="end" variant="muted"`; assistant replies have no bubble (text directly in `MessageContent`).
- **Field**: `InputGroupTextarea className="min-h-14"` / `"p-3"`; send button `size="icon-sm"` + `rounded-full` + `ml-auto`.
- **Entrance**: `motion.create(MessageScrollerItem)` with transform/opacity variants, initial set to `false` when `useReducedMotion()` is true (demo; variants live in `registry/_support/lib/message-animations.ts`).
- **Thinking text**: `shimmer` utility (running TraceTitle does it automatically). Tokens: those of the parts (`reference/theming/tokens.md`).

## 5. Extending

- **Own the composition.** Put `ChatThread`, `ChatPrompt` and the part renderers in `components/chat/*` in the target project; keep `components/ui/*` upstream-identical.
- **Tools that need the user** (questions, approvals): leave the tool unresolved in the script, render the pending part (`input-available` → UI; `approval-requested` → an Item with Approve/Deny outside the Trace), then `addToolOutput` / `addToolApprovalResponse` with `sendAutomaticallyWhen` (`reference/guides/helpers/ai-sdk.official.md` → Human in the Loop; worked example `reference/components/questionnaire/snippets/questionnaire-tool.tsx`).
- **Model / effort picker**: two DropdownMenus in the prompt addon; send ids in `body` (`reference/ai-elements/model-selector/AI-GUIDE.md`).
- **Checkpoints, context usage, citations**: Marker + Button calling `setMessages`, HoverCard + Progress from metadata `usage`, HoverCard on `source-url` parts (see the rule list in `.claude/skills/shadcn/rules/chat.md`).
- **Testing**: `chat.transport({ delayMs: 0 })` plus `mode: "instant"` parts give a deterministic stream for CI.
- **Migrating from AI SDK Elements `conversation.tsx`**: the prompt in `docs.official.md` → "Migrating from AI SDK Elements" (Conversation → Provider+Scroller, ConversationContent → Viewport+Content, ConversationScrollButton → MessageScrollerButton, drop `use-stick-to-bottom`).

## 6. Accessibility

- MessageScroller supplies the labelled region (`aria-label="Messages"`) and the `role="log"` live region; `aria-busy` while streaming announces each finished row once.
- The textarea needs a name (`aria-label="Message"` in the demo); icon buttons need `aria-label` or sr-only text ("Send", "Stop", "Reset conversation").
- Enter sends, Shift+Enter adds a newline (`requestSubmit()` keeps native form validation and `onSubmit`).
- Running steps are announced through Trace titles ("Running pnpm build"); status must be in words, not only color.
- Respect reduced motion for entrance animations (`useReducedMotion`).

## 7. Pitfalls

- **Looking for `import { Chat } from …`.** There is none; compose the parts (this guide, `registry/examples/chat-demo.tsx`).
- **Script and transport built inside the component.** Cause: `createChat()…` / `chat.transport()` in the render body rebuilds the script and a new transport object on every render. Fix: module scope, as every official demo does (or `useMemo` for per-instance scripts).
- **"No assistant response found for this transcript."** Cause: the script ran out and no `fallback`. Fix: pass `fallback` to `chat.transport()`.
- **Mock left in production.** Fix: swap to `DefaultChatTransport`; nothing else changes. Conversely, do not call a real endpoint in offline demos/tests.
- **API key in client code / `NEXT_PUBLIC_*` key.** Fix: keys only in the server route.
- **`convertToModelMessages` not awaited.** Type error in ai v7 (it returns a Promise). Fix: `await`.
- **Hand-rolled scroll (useStickToBottom, ScrollArea, `scrollIntoView` effects).** Fix: MessageScroller with `autoScroll` + `scrollAnchor` (`.claude/skills/shadcn/rules/chat.md`).
- **Tool row passed SDK state as status**, or a collapsible without content before output. Fix: `ToolRow` mapping (`snippets/chat-thread.tsx`).
- **Radix-era triggers.** `<TooltipTrigger asChild>` / `<DropdownMenuTrigger asChild>` break; use `render={<Button … />}` / `render={<InputGroupButton … />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Thread collapses to 0 height** or the page scrolls instead of the thread: missing `min-h-0` / bounded parent.

## 8. Offline integration checklist

- [ ] Install the ui items (all exist in `public/r/`): `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add` with `http://127.0.0.1:4319/r/message-scroller.json`, `message.json`, `bubble.json`, `input-group.json`, plus as used `trace.json`, `code-block.json`, `empty.json`, `dropdown-menu.json`, `tooltip.json`, `marker.json` (each as a full `http://127.0.0.1:4319/r/<item>.json` URL; the exact command is in [deps.md](deps.md)).
- [ ] npm packages from the mirror: `@base-ui/react`, `@shadcn/react`, `class-variance-authority`, `cn`, `lucide-react`; AI wiring: `ai`, `@ai-sdk/react`, `@shadcn/helpers` (mock transport); optional `motion`, `streamdown`, `shiki`. A real endpoint also needs a provider package (not in this repo).
- [ ] **No API keys are needed for the demos or the scripted snippets**; they never touch the network.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`, `scroll-fade-*`); tokens per part (`reference/theming/tokens.md`).
- [ ] The chat component file starts with `"use client"` (hooks). Vite: drop nothing; the directive is ignored. Route handler (`app/api/chat/route.ts`) is Next.js-only; Vite needs a separate server.
- [ ] Root `TooltipProvider` if you use tooltips (starters include it); no other provider.
- [ ] Existing `components/ui/*` files in the target were not overwritten; diff first (`reference/target-project-snippet.md`).
