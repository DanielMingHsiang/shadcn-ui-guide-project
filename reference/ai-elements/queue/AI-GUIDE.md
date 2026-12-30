---
component: queue
category: AI Elements
primitive: none
related: [trace, plan, task]
authored: true
---

# Queue — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` (no `queue.tsx`; Queue is a Trace composition)

## 1. When to use

Use **Queue** for the agent's todo list, split into two sections: "N to do" and "N completed", each a `TraceCollapsible` with a nested `Trace` of todo lines. The agent rewrites the whole list as it works, so todos move between sections. Trace details: `reference/components/trace/AI-GUIDE.md`. Upstream previews use base-rhea; here base-nova.

| Need | Use instead |
|---|---|
| A fixed ordered plan with progress "2 of 5 done" | Plan |
| Steps discovered while working | Task |
| A user-editable todo list (checkboxes, drag) | Not Trace: Checkbox + Field rows or a Table |
| Queued outgoing user messages / attachments | Message / Attachment components |

Demos: `registry/examples/queue-demo.tsx` (AI SDK `writeTodos` tool), `registry/examples/queue-descriptions.tsx` (todos with descriptions), `registry/examples/queue-basic.tsx` (static).

## 4. Styling & customization

- **Status mapping** (`docs.official.md` → AI SDK): `pending` → To do + `CircleIcon`, no status; `in_progress` → To do + `CircleDotIcon`, `status="running"` only while the chat streams; `completed` → Completed + `CircleCheckIcon`, no status.
- **Section lines.** `ListTodoIcon` "N to do", `ListChecksIcon` "N completed"; render a section only when it has items (`queue-demo.tsx`). Both sections `defaultOpen` in the demo.
- **Descriptions.** A todo with a description becomes a `TraceCollapsible` that opens to show it; without one it stays a `TraceLine` (`queue-descriptions.tsx`, which also uses `keepMounted` on section content).
- **Data.** Each `writeTodos` call carries the whole list: take the last call whose state is not `input-streaming` and read `input.todos`.
- **Keys.** The demo keys todos by `content`; give todos a stable id if titles can repeat.
- **Tokens.** `--muted-foreground`, `--foreground`, `--border`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Merging every `writeTodos` call.** Symptom: duplicated todos. Cause: each call is a full snapshot. Fix: render only the last complete call.
- **Half-parsed list flickers.** Cause: reading a call still at `input-streaming`. Fix: skip it.
- **In-progress todo shimmers after Stop.** Fix: gate `"running"` on streaming.
- **Wrapping the list in ScrollArea** (AI SDK Elements habit). The base Queue drops it; let the message scroller scroll (`docs.official.md` migration prompt).
- **Todo action buttons inside a section trigger.** The trigger is a `<button>`; keep actions outside it.
- **Using `opacity-*` for completed todos.** `chat.md` forbids dimming lines manually; the icon and section carry the state.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json` (bundles `collapsible`). Demo chat rows: `message.json`, `bubble.json`, `button.json`. No `queue.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react`. AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`) and defines the tokens above.
- [ ] No provider. `"use client"` where state/handlers live (Next.js); nothing in Vite.
- [ ] Existing customized `components/ui/trace.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
