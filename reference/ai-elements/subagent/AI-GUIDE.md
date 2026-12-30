---
component: subagent
category: AI Elements
primitive: none
related: [trace, tool, chain-of-thought, badge, code-block]
authored: true
---

# Subagent — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` + `components/ui/code-block.tsx` + `components/ui/badge.tsx` (no `subagent.tsx`)

## 1. When to use

Use **Subagent** for work the agent hands to another agent: one line titled with the run ("Ran the research agent") that opens to the subagent's own tool calls (a nested `Trace` of Tool lines) and its result. Built as `TraceCollapsible` + `TraceCollapsibleContent keepMounted` + nested `Trace`. Trace details: `reference/components/trace/AI-GUIDE.md`. Upstream previews use base-rhea; here base-nova.

| Need | Use instead |
|---|---|
| A single tool call made by the main agent | Tool (`reference/ai-elements/tool/AI-GUIDE.md`) |
| The main agent's own steps under one summary | Chain of Thought |
| Thinking text | Reasoning |
| Model picker for the user | Model Selector (DropdownMenu) |

Demos: `registry/examples/subagent-demo.tsx` (AI SDK, preliminary outputs), `registry/examples/subagent-running.tsx` (in progress), `registry/examples/subagent-details.tsx` (task, model, tools, duration), `registry/examples/subagent-basic.tsx`.

## 4. Styling & customization

- **Status** (`docs.official.md` → AI SDK): `input-*` or `output-available` with `preliminary: true` → `"running"` + "Running …" while the chat streams; final `output-available` → none + "Ran …"; `output-error` or still running after the chat stops → `"error"` + "Failed to run …".
- **Running.** Line `status="running"` with `LoaderCircleIcon animate-spin`; the content shows tool calls so far; add the result when it finishes (`subagent-running.tsx`).
- **Details.** At the top of the content: the given task as text and model/tools as `Badge` (`variant="secondary"` for the model, `variant="outline" className="font-mono"` for tool names); duration in `TraceDescription` after the title (`subagent-details.tsx`).
- **Content layout.** `TraceCollapsibleContent keepMounted className="flex flex-col gap-3"` holding badges, task text, the nested `Trace`, and the final report `<p>`.
- **Nested calls.** Map each nested tool part exactly like Tool (`part.output.parts`); outputs inside use `CodeBlock size="sm"` + `CodeBlockContent wrap className="max-h-64"`.
- **Tokens.** `--muted-foreground`, `--destructive`, `--secondary`, `--border`, `--input`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **"Ran" shown while the subagent still streams.** Cause: checking only `output-available`. Fix: `done = part.state === "output-available" && !part.preliminary`.
- **Nested calls lose their open state** when the run line closes. Fix: `keepMounted` on the run's content.
- **Collapsible before any nested part exists.** Fix: bare `TraceLine` while `parts.length === 0` (as `subagent-demo.tsx` does).
- **Accordion per tool call** (AI SDK Elements `AgentTools` habit). Use a nested `Trace` of `TraceLine`s (`docs.official.md` migration prompt).
- **Model badge inside the trigger competing with the title.** Keep badges in the content; the line has only icon, title and optional description.
- **Repo-internal demo import** `@/registry/_support/lib/ai`: use `@shadcn/helpers/ai-sdk` or a real transport.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/code-block.json http://127.0.0.1:4319/r/badge.json` (trace bundles `collapsible`, code-block bundles `button`). Demo chat rows: `message.json`, `bubble.json`. No `subagent.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`. AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`) and defines the tokens above.
- [ ] No provider. `"use client"` where state/handlers live (Next.js); nothing in Vite.
- [ ] Existing customized `trace.tsx`, `code-block.tsx`, `badge.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
