---
component: reasoning
category: AI Elements
primitive: none
related: [trace, tool, chain-of-thought, message]
authored: true
---

# Reasoning — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` (no `reasoning.tsx`; Reasoning is a Trace composition)

## 1. When to use

Use **Reasoning** for a `reasoning` message part: one line that reads "Thinking" (running, open) while the model thinks and "Thought" (closed) when it is done, with the text inside a `TraceCollapsibleContent`. Install `trace` and copy the composition; do not hand-roll a `Collapsible` (`.claude/skills/shadcn/rules/chat.md` → "Assistant activity uses Trace", whose Correct example is exactly this). Trace details: `reference/components/trace/AI-GUIDE.md`. Upstream previews use base-rhea; here they render with base-nova.

| Need | Use instead |
|---|---|
| A tool call (command, file read, search) | Tool (`reference/ai-elements/tool/AI-GUIDE.md`) |
| A summary of several steps ("Researched in 3 steps") | Chain of Thought |
| The final answer text | Plain text / Markdown in `MessageContent`, no Trace |
| A "thinking…" placeholder with no reasoning part | `shimmer` utility on text (`.claude/skills/shadcn/rules/styling.md`) |

Demos: `registry/examples/reasoning-demo.tsx` (AI SDK, scripted with the helper transport), `registry/examples/reasoning-duration.tsx` (static with duration), `registry/examples/reasoning-basic.tsx`.

## 4. Styling & customization

- **Lifecycle.** Plain `TraceLine` while `text` is empty (nothing to open), then `TraceCollapsible` with `open={open ?? running}` and `onOpenChange={setOpen}`, so it opens while streaming, closes when done, and a reader's click wins (`docs.official.md` → AI SDK).
- **Icon.** `LoaderCircleIcon className="animate-spin"` while running, `CircleCheckIcon` after; `status="running"` adds the title shimmer (stopped under reduced motion).
- **Text.** Pass `className="whitespace-pre-wrap"` on `TraceCollapsibleContent` to keep the model's line breaks. The class lands on the inner `trace-collapsible-content-inner` div (bordered, muted text). For Markdown, render it inside the content (the AI SDK Elements wrapper used Streamdown; `streamdown` is in this repo's package.json).
- **Duration.** The AI SDK does not time reasoning: measure on the server, send it as message metadata, show it in `TraceDescription` after the title (`reasoning-duration.tsx`). Keep the title "Thought"; put `12s` in the description.
- **Several reasoning parts** in one message: one line each, all in the same `Trace`.
- **Tokens.** `--muted-foreground`, `--foreground`, `--border`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Raw `Collapsible` + "Thinking..." trigger.** Symptom: no shimmer, wrong spacing, no chevron, inconsistent with tool rows. Fix: `TraceCollapsible` > `TraceCollapsibleTrigger` > `TraceLine` (`chat.md` Incorrect/Correct pair).
- **`open={running}` without local state.** Symptom: the reader cannot open a finished thought, or it snaps shut while they read. Fix: `open ?? running` with `useState<boolean>()`. `TraceCollapsible` types `open` to require `onOpenChange`.
- **Collapsible before any text.** Symptom: chevron opens an empty panel. Fix: return the bare line while `text.length === 0`.
- **Shimmer never stops.** Cause: using `part.state === "streaming"` alone after the chat was stopped. Fix: `running = streaming && part.state === "streaming"`, as in `docs.official.md`.
- **Spinner via custom keyframes or `opacity-*` dimming.** Use `animate-spin` on the icon and `status`; `chat.md` forbids `opacity-*` on lines.
- **`asChild` on the trigger.** Base UI composes with `render`; the trigger must stay a real button wrapping the line, never `render={<TraceLine />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Demo helper imports.** `@/registry/_support/lib/ai` is repo-internal; in a target app import `createChat` from `@shadcn/helpers/ai-sdk` or use a real transport.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json` (bundles `collapsible`). Chat rows in the demo also use `message.json`, `bubble.json`, `button.json`. No `reasoning.json` exists. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react` (+ `class-variance-authority` for Button/Bubble). AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (the `shimmer` utility) and defines the tokens above (`reference/theming/tokens.md`).
- [ ] No provider required. The component holding `useState`/`useChat` needs `"use client"` in Next.js; nothing in Vite.
- [ ] Existing customized `components/ui/trace.tsx` / `collapsible.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
