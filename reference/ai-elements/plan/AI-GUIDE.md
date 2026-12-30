---
component: plan
category: AI Elements
primitive: none
related: [trace, task, queue, chain-of-thought]
authored: true
---

# Plan — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` (no `plan.tsx`; Plan is a Trace composition)

## 1. When to use

Use **Plan** when the agent decides every step before it starts (a migration, a checklist): one `TraceCollapsible` whose line is the goal with progress in a `TraceDescription` ("2 of 5 done"), and a nested `Trace` with one `TraceLine` per step, each done, running or pending. Trace details: `reference/components/trace/AI-GUIDE.md`. Upstream previews use base-rhea; here base-nova.

| Need | Use instead |
|---|---|
| Steps only known as the agent takes them | Task (`docs.official.md` links it; comparison table in `reference/ai-elements/task/docs.official.md`) |
| A todo list the agent rewrites, split into To do / Completed | Queue |
| A summary of steps already taken | Chain of Thought |
| A form-like multi-step wizard for the user | Not Trace: Tabs / a stepper built from Field + Button |

Demos: `registry/examples/plan-demo.tsx` (AI SDK data part updating in place), `registry/examples/plan-description.tsx` (text above the steps), `registry/examples/plan-basic.tsx` (static).

## 4. Styling & customization

- **Step status.** done → no status + `CircleCheckIcon`; running → `status="running"` (only while the chat streams) + `CircleDotIcon`; not started → `status="pending"` + `CircleIcon`. `"pending"` is the only status that dims a line (`data-[status=pending]:opacity-60` built into `TraceLine`).
- **Plan line.** `RouteIcon` in the demos; `status="running"` while streaming and not all done; progress `{done} of {steps.length} done` in `TraceDescription`. `defaultOpen` on the plan's `TraceCollapsible`.
- **Description.** Put a `<p>` above the nested `Trace` inside `TraceCollapsibleContent className="flex flex-col gap-3"` (`plan-description.tsx`).
- **Step titles** are imperative ("Run the type checker") because they describe intended work, unlike Tool titles.
- **Data.** Stream the plan as a data part with a fixed `id` (`writer.write({ type: "data-plan", id: "plan", data })`); the AI SDK replaces a data part with the same `id`, so the plan updates in place. Read it with `message.parts.find((part) => part.type === "data-plan")`.
- **Tokens.** `--muted-foreground`, `--foreground`, `--border`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Dimming pending steps with `opacity-*`.** Symptom: double-dimmed text. Fix: `status="pending"` already applies it; `chat.md` forbids manual `opacity-*`.
- **Running step keeps shimmering after Stop.** Fix: `status = streaming && step.status === "running" ? "running" : undefined`, as `plan-demo.tsx` does.
- **Plan duplicated on every update.** Cause: a new data part `id` per write. Fix: one fixed `id` so the SDK replaces it.
- **Action buttons inside the plan trigger.** The trigger is a `<button>`; per the migration prompt in `docs.official.md`, render actions next to `TraceCollapsibleTrigger`, not inside it.
- **Card-based Plan from AI SDK Elements.** The base version is Trace, not Card; use the migration prompt in `docs.official.md`.
- **Using Plan for discovered work.** If you cannot list pending steps up front, use Task.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json` (bundles `collapsible`). Demo chat rows: `message.json`, `bubble.json`, `button.json`. No `plan.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react`. AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`) and defines the tokens above.
- [ ] No provider. `"use client"` where state/handlers live (Next.js); nothing in Vite.
- [ ] Existing customized `components/ui/trace.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
