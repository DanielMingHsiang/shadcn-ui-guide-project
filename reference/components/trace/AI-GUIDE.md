---
component: trace
category: AI
primitive: "@base-ui/react/collapsible"
related: [collapsible, marker, message, code-block, message-scroller]
authored: true
---

# Trace — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx`

## 1. When to use

Use **Trace** for what the agent did or is doing: reasoning, tool calls, commands, file reads/edits, sources, plan steps, subagent runs. One `TraceLine` reports one thing (icon + one-sentence title + optional description + `status`). Behavior wraps the line: alone it is text; inside `TraceCollapsibleTrigger` it expands; inside `<a href>` it links; inside a Dialog/Sheet/Drawer/Popover trigger it opens an overlay. The official rule set is long and binding: `.claude/skills/shadcn/rules/chat.md` → "Assistant activity uses Trace" (read it before composing).

```text
Trace                              list of rows (styles any trigger/link wrapping a TraceLine)
├── TraceLine status?              span: TraceIcon · TraceTitle · TraceDescription? · trailing TraceIcon?
└── TraceCollapsible open/defaultOpen
    ├── TraceCollapsibleTrigger    real button (Base UI Collapsible.Trigger) + auto chevron
    │   └── TraceLine
    └── TraceCollapsibleContent    detail (text, CodeBlock, or a nested Trace)
```

| Need | Use instead |
|---|---|
| A note or divider between turns ("Today", "Conversation compacted") | Marker |
| The assistant's prose answer | Message (markdown inside `MessageContent`) |
| A pending tool approval | Item with Approve/Deny (outside the Trace) |
| A folder tree of files | Nested Collapsibles (AI Elements File Tree) |
| A generic disclosure outside chat (FAQ, settings section) | Collapsible / Accordion |

The AI Elements Tool, Reasoning, Chain of Thought, Task, Plan, Sources, Subagent, Terminal, Stack Trace and Test Results pages are all Trace compositions (`reference/ai-elements/tool/docs.official.md` etc.). AI SDK mapping demos: `registry/examples/trace-thinking.tsx` (reasoning part), `registry/examples/trace-tool-calls.tsx` (tool parts), and the `ReasoningRow` / `ToolRow` in `registry/examples/chat-demo.tsx`.

## 4. Styling & customization

- **Status** (`TraceLine status`): none = done ("Ran pnpm install"), `"running"` (title gets `shimmer`, stops under reduced motion), `"error"` (`text-destructive`, trigger too), `"pending"` (not started; the ui file dims it itself). Words must match: Running / Ran / Failed to run (`registry/examples/trace-status.tsx`).
- **Description**: `TraceDescription` after the title for counts, durations, diff stats; `tabular-nums`, `text-muted-foreground/70`, never truncates. The title truncates (`registry/examples/trace-description.tsx`).
- **Content**: `className` on `TraceCollapsibleContent` goes to the **inner** div (`mt-2 ml-… border-l pl-4 text-muted-foreground`), not to the animated panel. Use it for `whitespace-pre-wrap` (reasoning text) or spacing. Muted blocks inside need `text-foreground`; `CodeBlock` sets its own color. Tool output: `CodeBlock size="sm"` + `CodeBlockContent wrap className="max-h-64"`.
- **Open state**: rows start closed; `defaultOpen`, or `open` + `onOpenChange` (TypeScript requires both together). Stream-open with reader override: `open={open ?? running}` with `useState<boolean>()` (`registry/examples/trace-open.tsx`).
- **Keep nested state**: `keepMounted` on `TraceCollapsibleContent` keeps nested rows' open state while closed.
- **Trailing icon** only for a link (arrow-up-right + sr-only "(opens in a new tab)") or an overlay (chevron-right). The collapsible trigger already adds its chevron (rotates 90° via `aria-expanded`).
- **Tokens**: `--muted-foreground`, `--foreground`, `--destructive`, `--ring` (`reference/theming/tokens.md`); `shimmer` comes from `shadcn/tailwind.css`.

## 7. Pitfalls

- **Line rendered as the trigger.** Symptom: a `span` acting as a button, no keyboard focus. Cause: `render={<TraceLine />}` or Radix-era `asChild` on a trigger. Fix: trigger outside, `TraceLine` inside (`<SheetTrigger><TraceLine>…</TraceLine></SheetTrigger>`).
- **Empty expandable row.** Cause: `TraceCollapsibleTrigger` rendered before the tool output exists. Fix: plain `TraceLine` until output arrives, then the collapsible (`ToolRow` in `.claude/skills/shadcn/rules/chat.md`).
- **Passing SDK states straight through.** Symptom: `status="output-available"` type error or wrong color. Fix: map yourself: `input-streaming`/`input-available` while streaming → `"running"`; `output-error` → `"error"`; `output-available` → none.
- **Dimming done rows with `opacity-*`.** Fix: never; only `"pending"` is dimmed, by the component.
- **Custom padding on the content does nothing to the panel.** Cause: `className` targets the inner div. Fix: that is intended; do not fight the height animation (`h-(--collapsible-panel-height)`).
- **Approval shown as a Trace row.** Fix: render `approval-requested` parts as an Item outside the Trace; after the answer it becomes a line again.
- **Hand-rolled `<pre>` for output.** Fix: CodeBlock (`.claude/skills/shadcn/rules/chat.md` → Code and tool output use CodeBlock).
- **Status only in color.** Fix: say it in the title too ("Failed to run pnpm lint").

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json` (brings `collapsible`). Tool output also needs `http://127.0.0.1:4319/r/code-block.json`. Manual fallback: [deps.md](deps.md).
- [ ] npm packages from the mirror: `@base-ui/react`, `cn`, `lucide-react`. AI SDK demos add `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer`); tokens in Styling exist (`reference/theming/tokens.md`).
- [ ] No provider. `trace.tsx` has no `"use client"` itself, but it renders the client `Collapsible`; open-state hooks belong in your client component. Vite: no directive needed.
- [ ] The target's existing `components/ui/trace.tsx` / `collapsible.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
