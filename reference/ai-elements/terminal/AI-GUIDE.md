---
component: terminal
category: AI Elements
primitive: none
related: [trace, code-block, tool, stack-trace, test-results]
authored: true
---

# Terminal — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` + `components/ui/code-block.tsx` (no `terminal.tsx`; Terminal is a composition)

## 1. When to use

Use **Terminal** for a shell command the agent runs (lint, tests, build) whose output streams in while it runs: a `TraceCollapsible` per command, `TraceLine` with `TerminalIcon` + "Running / Ran / exited with code N", and the output in `CodeBlock size="sm"` > `CodeBlockContent wrap className="max-h-64"`. It is Tool specialized for commands, plus live output. Official demos: `registry/examples/terminal-basic.tsx` (one finished command), `registry/examples/terminal-error.tsx` (exit code 1, `defaultOpen`), `registry/examples/terminal-demo.tsx` (AI SDK: three commands, output streamed through a `data-terminal` part with the tool call's id, opens while running). State mapping for the tool part: `reference/ai-elements/tool/AI-GUIDE.md`; timer-driven offline run without the SDK: `reference/ai-elements/tool/snippets/scripted-tool-run.tsx`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| Any non-shell tool call (read, search, fetch) | Tool |
| A failure with stack frames to navigate | Stack Trace (`reference/ai-elements/stack-trace/AI-GUIDE.md`) |
| A test run with suites and per-test errors | Test Results (`reference/ai-elements/test-results/AI-GUIDE.md`) |
| A command shown in the answer for the user to copy | CodeBlock at default size with `CodeBlockCopyButton` |
| An interactive shell the user types into | Not this; Terminal is read-only activity |

## 4. Styling & customization

- **Status & title** (docs → Exit Code): running → `status="running"`, "Running pnpm build"; exit 0 → no status, "Ran pnpm build"; other exit code → `status="error"`, "pnpm lint exited with code 1"; unfinished after the stream ended → `status="error"`, "Failed to run …" (`getTitle` in `terminal-demo.tsx`).
- **Output block.** Always `CodeBlock size="sm"` + `CodeBlockContent wrap className="max-h-64"`; pass the raw string (no syntax highlighting, no ANSI renderer; the migration prompt drops `ansi-to-react`). Strip ANSI escape codes server-side if your runner emits them.
- **Open while running.** `open={open ?? (running && output.length > 0)}` with `onOpenChange={setOpen}`: opens on the first output chunk, and the reader's click wins after that. In a finished transcript the demo opens only the last command (`defaultOpen={busy ? undefined : part === tools.at(-1)}`).
- **Errors.** Exit-code failures keep the normal `CodeBlock` (the output is the explanation); `variant="destructive"` is for an `output-error` errorText if you want it red (Tool convention).
- **Copy / clear buttons.** Put `CodeBlockActions` + `CodeBlockCopyButton value={output}` directly in the `CodeBlock` (floats top-right, shows on hover/focus), never inside the trigger.
- **A finished command with no output** (e.g. `pnpm install` in `terminal-error.tsx`) is a bare `TraceLine`, not a collapsible.
- **Tokens.** `--muted-foreground`, `--foreground`, `--destructive`, `--input`, `--border`, `--ring`. See `reference/theming/tokens.md`.

## 7. Pitfalls

- **Output only appears at the end.** Cause: tool results arrive once the command exits. Fix: write the growing output as `writer.write({ type: "data-terminal", id: toolCallId, data: { output } })`; the SDK replaces a data part with the same id, so it grows in place. Read it with `getOutput(message, toolCallId)` (docs → AI SDK).
- **Appending chunks to the data part.** Symptom: only the last chunk shows. Cause: replacement semantics. Fix: send the accumulated output each time (`output.slice(0, index + 1).join("\n")` in the demo).
- **Empty panel when opened early.** The demo keeps `TraceCollapsible` from the start so output can stream in place, but only auto-opens once `output.length > 0`. If a command can finish with no output, render a plain `TraceLine` instead (`chat.md`: a trigger always has content).
- **Forever "Running".** Derive `running = streaming && state is input-*`; once the stream stops, unfinished calls read "Failed to run".
- **Controlled `open` without `onOpenChange`.** `TraceCollapsible` types `open` so it requires `onOpenChange`; TypeScript error otherwise.
- **Buttons inside `TraceCollapsibleTrigger`.** Nested interactive content; render status/actions next to the trigger (migration prompt).
- **Radix habits.** No `asChild`; triggers wrap the line (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Demo imports.** Replace `@/registry/_support/lib/ai` with `createChat` from `@shadcn/helpers/ai-sdk` and a local copy of `getMessageText` (`registry/_support/lib/ai.ts`). Scripted streaming uses `writer.data({ type: "data-terminal", id, data }).sleep(200)` and `writer.tool("runCommand", { toolCallId: id, input })` (see `terminal-demo.tsx`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/code-block.json` (trace pulls `collapsible`, code-block pulls `button`); for the chat demo add `message.json`, `bubble.json`. There is no `terminal.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; with a chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers`).
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer` on running titles); tokens `--muted-foreground`, `--foreground`, `--destructive`, `--input`, `--border`, `--ring` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Next.js: `"use client"` on the component with `useChat`/`useState` (open state). Vite: no directive.
- [ ] Existing customized `components/ui/trace.tsx`, `code-block.tsx`, `collapsible.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
