---
component: task
category: AI Elements
primitive: none
related: [trace, plan, chain-of-thought, tool]
authored: true
---

# Task — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` (no `task.tsx`; Task is a Trace composition)

## 1. When to use

Use **Task** for a piece of work whose steps appear as the agent takes them ("Finding the project files" → "Found the project files"): a `TraceCollapsible` per task with a nested `Trace` of step lines in `TraceCollapsibleContent keepMounted`. Several tasks per reply go in one `Trace`; the running one is open, finished ones close. Trace details: `reference/components/trace/AI-GUIDE.md`. Upstream previews use base-rhea; here base-nova.

| Need | Use instead |
|---|---|
| All steps known up front, with pending steps and "2 of 4 done" | Plan |
| One summary over all tool calls of a turn | Chain of Thought |
| A single tool call | Tool (`reference/ai-elements/tool/AI-GUIDE.md`) |
| Agent-maintained todo list | Queue |

Demos: `registry/examples/task-demo.tsx` (AI SDK data parts, two tasks), `registry/examples/task-basic.tsx` (static, includes a link step).

## 4. Styling & customization

- **Task status from its steps.** Any step failed → `"error"` + "Failed to update …"; any step running → `"running"` + present tense; all done → none + past tense (`docs.official.md` → Status).
- **Open state.** `open={open ?? status === "running"}` + `onOpenChange={setOpen}` keeps the running task open and closes it when done unless the reader toggled it (`task-demo.tsx`).
- **`keepMounted`** on the task content, as in every official Task demo.
- **Steps.** `TraceLine` + `TraceTitle`, optional `TraceIcon` (`SearchIcon`, `FileTextIcon`). A step that links to a file wraps the line in `<a>` (`task-basic.tsx`). Step status after Stop: a still-running step becomes `"error"` (`getStepStatus` in `task-demo.tsx`).
- **Task icon.** `LoaderCircleIcon animate-spin` / `CircleAlertIcon` / `CircleCheckIcon` by status (`task-demo.tsx`).
- **Data.** One data part per task with its own `id` (`type: "data-task"`); writing the same `id` with a new step updates it in place. Read with `message.parts.filter((part) => part.type === "data-task")`.
- **Tokens.** `--muted-foreground`, `--destructive`, `--foreground`, `--border`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Task title stays in present tense after completion.** Fix: derive the title from step status (the demo stores both tenses per task).
- **Every task stays open.** Cause: `defaultOpen` on all tasks. Fix: controlled `open ?? running` so finished tasks close.
- **Duplicate tasks on each update.** Cause: new data-part `id` per write. Fix: stable `id` per task.
- **Step links made the trigger** or `asChild` on `<a>`. The `<a>` wraps the `TraceLine`; no `asChild` in Base UI (`.claude/skills/shadcn/rules/base-vs-radix.md`). In Next.js you may wrap with `next/link` `Link` the same way; in Vite use your router's link or a plain `<a>`.
- **Pending steps in a Task.** Tasks have none by definition; if you need them, it is a Plan.
- **Manual dimming / custom spinners.** Use `status` and `animate-spin`; no `opacity-*` (`chat.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json` (bundles `collapsible`). Demo chat rows: `message.json`, `bubble.json`, `button.json`. No `task.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react`. AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`) and defines the tokens above.
- [ ] No provider. `"use client"` where state/handlers live (Next.js); nothing in Vite.
- [ ] Existing customized `components/ui/trace.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
