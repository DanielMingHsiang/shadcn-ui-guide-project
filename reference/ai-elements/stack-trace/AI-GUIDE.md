---
component: stack-trace
category: AI Elements
primitive: none
related: [trace, tool, code-block, terminal, test-results]
authored: true
---

# Stack Trace — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` (+ `components/ui/code-block.tsx` for the other tool rows; no `stack-trace.tsx`; Stack Trace is a composition)

## 1. When to use

Use **Stack Trace** for a tool call that failed with a stack: a `TraceCollapsible` whose trigger is a `TraceLine status="error"` titled "Failed: TypeError: …", and whose content repeats the full error (`font-mono text-xs text-destructive`) then lists the frames. Split with `stack.split("\n").map((line) => line.trim())` → `[error, ...frames]`. Official demos: `registry/examples/stack-trace-basic.tsx` (frames as a muted mono list, `node_modules` frames dimmed), `registry/examples/stack-trace-frames.tsx` (your frames as links `#file:line`, framework frames folded into a nested "N framework frames" collapsible), `registry/examples/stack-trace-demo.tsx` (AI SDK: an `output-error` tool part rendered as Stack Trace among normal Tool rows). Tool-state mapping: `reference/ai-elements/tool/AI-GUIDE.md`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| A failed command whose output is plain text (no frames) | Tool row with `CodeBlock variant="destructive"`, or Terminal "exited with code 1" |
| Failed tests with per-test errors | Test Results (`reference/ai-elements/test-results/AI-GUIDE.md`) |
| An app error shown to the end user (not agent activity) | Alert `variant="destructive"` |
| A stack in the answer text itself | CodeBlock at default size |

## 4. Styling & customization

- **Title.** `TraceTitle` truncates, so always repeat the full error as the first line of the content (docs → Usage).
- **Frames block.** `ol` in `rounded-md bg-muted p-3 font-mono text-xs` (basic) or `flex flex-col gap-1 overflow-x-auto … whitespace-nowrap` for framework frames (frames demo). Your own frames get `text-foreground`, `node_modules` (and `node:` internals, in the AI SDK demo) stay muted.
- **Frame parsing.** `line.match(/^at (.+) \((.+):(\d+):(\d+)\)$/)` → function, file, line; frames without parentheses (anonymous) don't match, so keep the raw `line` as fallback text and key.
- **Frame links.** Each app frame is an `<a>` wrapping a `TraceLine` with `FileCodeIcon`; point `href` at your editor/viewer route (the demo uses `#file:line`). For an in-app viewer, wrap the line in a `SheetTrigger` instead (overlay pattern, trailing `ChevronRightIcon`).
- **Keep frames mounted.** `TraceCollapsibleContent keepMounted` (frames demo) keeps the frame links in the DOM while closed.
- **Error color comes from `status="error"`** (`text-destructive` on the line, also on hover). Never add your own red classes to the line.
- **Tokens.** `--destructive`, `--muted`, `--muted-foreground`, `--foreground`, `--border`, `--ring`. See `reference/theming/tokens.md`.

## 7. Pitfalls

- **No frames in `errorText`.** Cause: by default the AI SDK sends only the message. Fix: `onError: (error) => error instanceof Error ? (error.stack ?? error.message) : String(error)` in `toUIMessageStreamResponse`, development only (stacks leak server paths).
- **Copy / actions inside the trigger.** Symptom: nested buttons, clicks toggling the row. Fix: render copy buttons next to `TraceCollapsibleTrigger`, not inside it; there is no separate expand button since the whole line toggles (migration prompt).
- **Hand-rolled `<pre>` with red text.** Use this composition, or `CodeBlock variant="destructive"` when there are no frames (`chat.md` → CodeBlock).
- **`TraceLine` used as trigger / `asChild`.** The trigger wraps the line; Base UI uses `render`, with `nativeButton={false}` only for non-button render targets (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Keys from frame text.** Recursion frames repeat identical lines; key by index when frames can repeat.
- **Running rows that never end.** Map the other states like Tool: `streaming ? "Running" : "Failed to run"` for unfinished calls (`CommandRow` in `stack-trace-demo.tsx`).
- **Demo imports.** `@/registry/_support/lib/ai` is repo-internal: `createChat` comes from `@shadcn/helpers/ai-sdk` (script a failure with `writer.tool(…).sleep(ms).error(STACK)`); copy `getMessageText` from `registry/_support/lib/ai.ts`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/code-block.json` (trace pulls `collapsible`); for the chat demo add `message.json`, `bubble.json`, `button.json`. There is no `stack-trace.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; with a chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers`).
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer` for running rows); tokens `--destructive`, `--muted`, `--muted-foreground`, `--foreground`, `--border`, `--ring` defined (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Next.js: static stacks need no directive; the `useChat` component needs `"use client"`. Vite: no directive.
- [ ] Existing customized `components/ui/trace.tsx`, `collapsible.tsx`, `code-block.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
