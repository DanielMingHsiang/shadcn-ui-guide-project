---
component: chain-of-thought
category: AI Elements
primitive: none
related: [trace, tool, reasoning, task, subagent, badge, code-block]
authored: true
---

# Chain of Thought — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` + `components/ui/code-block.tsx` + `components/ui/badge.tsx` (no `chain-of-thought.tsx`)

## 1. When to use

Use **Chain of Thought** for a summary line ("Researched in 3 steps") that expands into the steps the agent took, each step its own line (usually a Tool line). It is a `TraceCollapsible` whose `TraceCollapsibleContent keepMounted` holds a nested `Trace` (`.claude/skills/shadcn/rules/chat.md`: "A summary … is a `TraceCollapsible` whose `TraceCollapsibleContent` holds a `Trace`"). Trace details: `reference/components/trace/AI-GUIDE.md`. Upstream previews use base-rhea; here base-nova.

| Need | Use instead |
|---|---|
| A single tool call | Tool (`reference/ai-elements/tool/AI-GUIDE.md`) |
| Thinking text | Reasoning |
| Steps decided before the work starts, with pending steps | Plan |
| Several named pieces of work per reply, each closing when done | Task |
| Work delegated to another agent | Subagent |
| A list of cited links only | Sources (a TraceCollapsible of link lines) |

Demos: `registry/examples/chain-of-thought-demo.tsx` (AI SDK, three tool kinds, search results, errors), `registry/examples/chain-of-thought-basic.tsx` (static).

## 4. Styling & customization

- **Summary line.** Set its `status` and title from the steps yourself: `"running"` + "Researching" while steps stream and before the answer starts; `"error"` if any step failed; otherwise none + "Researched in N steps". Open it while running with `open={open ?? running}` + `onOpenChange={setOpen}`.
- **Steps.** Each step is a `TraceLine` (or a `TraceCollapsible` when it has detail) with the tense matching its status: "Searching for …" / "Searched for …" / "Failed to search for …" (`docs.official.md` → Steps). Icons in the demo: `LoaderCircleIcon animate-spin` / `CircleCheckIcon` / `CircleAlertIcon`.
- **`keepMounted` on the summary content** so nested steps keep their own open state when the summary closes (Base UI `keepMounted` on Collapsible Panel, verified in `@base-ui/react/collapsible/panel/CollapsiblePanel.d.ts`).
- **Search results.** Hostnames as `Badge variant="secondary"` in a `TraceCollapsibleContent className="flex flex-wrap gap-1.5"`; or link lines (`<a>` > `TraceLine` + trailing `ArrowUpRightIcon` + sr-only "(opens in a new tab)") as the demo does. File lists: `Badge variant="secondary" className="font-mono"`.
- **Step errors.** `CodeBlock size="sm" variant="destructive"` with `CodeBlockContent wrap className="max-h-64"`.
- **Tokens.** `--muted-foreground`, `--destructive`, `--secondary` (Badge), `--input` (CodeBlock), `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Steps rendered flat next to the summary.** Symptom: the summary has nothing to open. Fix: steps go in a nested `Trace` inside `TraceCollapsibleContent`.
- **Nested steps collapse every time the summary closes.** Cause: missing `keepMounted`. Fix: add it to the summary's content.
- **Summary says "Researched" while steps still run** or never shows failure. Fix: derive status/title from the steps (`running = streaming && !answering`, `failed = count of output-error`), as in `docs.official.md` → AI SDK.
- **Buttons inside the trigger.** The trigger is a `<button>`; nested buttons are invalid. Put actions next to the trigger, not in it.
- **Link line made the trigger** (`render={<TraceLine />}`, `asChild`). The `<a>` wraps the line; Base UI uses `render`, never `asChild` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Remote favicons/images for results.** Offline targets cannot load them; use Badges or local `/placeholders/image.svg`.
- **Repo-internal demo import** `@/registry/_support/lib/ai`: replace with `@shadcn/helpers/ai-sdk` (`createChat`) or a real transport.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/code-block.json http://127.0.0.1:4319/r/badge.json` (trace bundles `collapsible`, code-block bundles `button`). Demo chat rows: `message.json`, `bubble.json`. No `chain-of-thought.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`. AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`) and defines the tokens above.
- [ ] No provider. `"use client"` where state/handlers live (Next.js); nothing in Vite.
- [ ] Existing customized `trace.tsx`, `code-block.tsx`, `badge.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
