---
component: tool
category: AI Elements
primitive: none
related: [trace, code-block, item, confirmation, chain-of-thought, subagent, sheet]
authored: true
---

# Tool — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` + `components/ui/code-block.tsx` (no `tool.tsx`; Tool is a composition)

## 1. When to use

Use **Tool** to show one tool call the agent made (ran a command, read a file, searched code): a `TraceLine` while it runs, a `TraceCollapsible` with a `CodeBlock` once output arrives, and an `Item` prompt while it waits for approval. There is no Tool component to install: install `trace` + `code-block` and copy the composition (official rule: `.claude/skills/shadcn/rules/chat.md` → "Assistant activity uses Trace"). Trace itself is covered in `reference/components/trace/AI-GUIDE.md`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| The model's thinking text, not a tool call | Reasoning (`reference/ai-elements/reasoning/AI-GUIDE.md`) |
| A summary line ("Researched in 3 steps") that expands into many calls | Chain of Thought |
| Work handed to a subagent, with its own nested calls | Subagent |
| Ask the person yes/no before a call runs | Confirmation (an `Item`, outside `Trace`) |
| Steps known up front with progress ("2 of 5 done") | Plan |
| Long output (a whole file) | Tool line wrapped in `SheetTrigger` (`registry/examples/tool-sheet.tsx`) |
| Code / logs shown as the answer itself (not activity) | CodeBlock at default size, no Trace |
| A divider or system note between turns | Marker |

## 2. Anatomy

```text
Trace                                   one per run of consecutive tool parts
├── TraceLine status=…                  call without output yet (running / failed / denied)
│   ├── TraceIcon > <TerminalIcon/>     aria-hidden; one icon per tool kind
│   ├── TraceTitle                      "Running …" / "Ran …" / "Failed to run …" / "Denied …"
│   └── TraceDescription (optional)     duration, exit code, count; does not truncate
└── TraceCollapsible                    call WITH output (output-available / output-error)
    ├── TraceCollapsibleTrigger         real <button>, adds its own chevron
    │   └── TraceLine …                 same line as above
    └── TraceCollapsibleContent
        └── CodeBlock size="sm"         variant="destructive" for errors
            └── CodeBlockContent wrap className="max-h-64"

Item variant="outline" size="sm"        approval-requested: a prompt, OUTSIDE Trace
├── ItemMedia variant="icon"
├── ItemContent > ItemTitle "Run …?" (+ ItemDescription)
└── ItemActions > Button "Deny" (outline) + Button "Approve"
```

- `TraceLine` `status` accepts only `"running" | "error" | "pending"` (or nothing). Running adds the `shimmer` to the title; error colors the line `text-destructive` (verified in `components/ui/trace.tsx`).
- `TraceCollapsible` is the Base UI Collapsible root; `open` is typed so that passing it also requires `onOpenChange`.

## 3. Patterns

**State mapping (the core of Tool).** Trace does not read AI SDK parts; map `part.state` yourself (table in `docs.official.md` → States, demo `registry/examples/tool-states.tsx`):

| Tool part state | Render | `status` | Title |
|---|---|---|---|
| `input-streaming`, `input-available` (chat streaming) | `TraceLine` | `"running"` | Running … |
| same, after the chat stopped | `TraceLine` | `"error"` | Failed to run … |
| `approval-requested` | `Item` outside `Trace` | – | Run …? + Deny/Approve |
| `approval-responded` | `TraceLine` | `"running"` if approved, none if denied | Running … / Denied … |
| `output-available` | `TraceCollapsible` + CodeBlock | none | Ran … |
| `output-error` | `TraceCollapsible` + destructive CodeBlock | `"error"` | Failed to run … |
| `output-denied` | `TraceLine` | none | Denied … |

Domain wrapper with every state, per-tool icons/verbs, duration in `TraceDescription`, and run grouping: `snippets/tool-row.tsx`.

**Input → running → output (scripted, offline).** `snippets/scripted-tool-run.tsx` drives the states with timers (no backend), including Stop: a call still at `input-available` when streaming ends becomes "Failed to run". Official equivalent with the AI SDK helper transport: `registry/examples/tool-demo.tsx`. Exception from `docs.official.md`: a client-side tool stays `input-available` until you call `addToolOutput`; show it as waiting, not failed.

**Approval / confirmation flow.** `approval-requested` renders an `Item` with Deny and Approve; answering calls `addToolApprovalResponse({ id: part.approval.id, approved })`, and `useChat({ sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses })` resumes the chat when every approval has an answer. After the answer the call is a Tool line again (Running → Ran, or Denied). Offline version: `snippets/approval-flow.tsx`; official: `registry/examples/tool-approval.tsx` and `registry/examples/confirmation-demo.tsx`. Details in `reference/ai-elements/confirmation/AI-GUIDE.md`.

**Grouping.** One `Trace` per run of consecutive tool parts. A text part or a pending approval ends the run (`chat.md`). `ToolCalls` in `snippets/tool-row.tsx` implements this split.

**Open state.** Rows start closed. `defaultOpen` only applies on mount; `tool-demo.tsx` passes `defaultOpen={busy ? undefined : part.state === "output-error"}` so errors open in a finished transcript. To open while running and let the reader's click win, use `open={open ?? running}` with `onOpenChange={setOpen}` (`reference/components/trace/docs.official.md` → Open State).

**Long output in a Sheet.** Wrap the line in `SheetTrigger` (no `render`, no `asChild`), add a trailing `TraceIcon` with `ChevronRightIcon`, and show a default-size `CodeBlock lineNumbers` in `SheetContent` (`registry/examples/tool-sheet.tsx`).

**Static (no SDK).** `registry/examples/tool-basic.tsx` (one row) and `tool-states.tsx` (all four visual states).

## 4. Styling & customization

- **Output block.** Inside a row always `CodeBlock size="sm"` + `CodeBlockContent wrap className="max-h-64"` (`chat.md` → CodeBlock rule). Errors: `variant="destructive"` on `CodeBlock`; never recolor it with classes. Don't syntax-highlight tool output; pass the string.
- **Copy button.** With no header, put `CodeBlockActions` directly in `CodeBlock`; it floats top-right and shows on hover/focus (always visible on coarse pointers). `CodeBlockCopyButton` takes the text as `value` (`snippets/tool-row.tsx`).
- **Secondary text.** Duration, exit code or diff stat go in `TraceDescription` after the title (`text-muted-foreground/70 tabular-nums`, never truncates); never a hand-made span.
- **Icons.** One icon per tool kind inside `TraceIcon` (`size-4` unless the svg has a `size-*` class). Trailing `TraceIcon` only for a link (ArrowUpRight) or overlay (ChevronRight).
- **Status visuals come from the line.** `data-status` on `TraceLine` drives color and shimmer. Do not add `opacity-*`, custom keyframes or a spinner class to the title; use the `shimmer` utility from `shadcn/tailwind.css` if you need it elsewhere (`.claude/skills/shadcn/rules/styling.md`).
- **Width.** Lines are `w-fit max-w-full` and the title truncates; constrain the container (`className="max-w-sm"` on `Trace` in the demos), not the line.
- **Slots.** `data-slot`: `trace`, `trace-line`, `trace-icon`, `trace-title`, `trace-description`, `trace-collapsible`, `trace-collapsible-trigger`, `trace-collapsible-content` (+ inner `trace-collapsible-content-inner`, which receives your `className`), `code-block`, `code-block-content`.
- **Tokens.** `--muted-foreground`, `--foreground`, `--destructive`, `--ring` (Trace); `--input`, `--border` (CodeBlock); `--border`, `--muted` (Item). See `reference/theming/tokens.md`.

## 5. Extending

- **Wrap, don't fork.** Keep `components/ui/trace.tsx` and `code-block.tsx` upstream; build `ToolRow` / `ToolApprovalPrompt` / `ToolCalls` in your app (`snippets/tool-row.tsx`). Type the input from your tool definitions (`UIMessage<…, …, { runCommand: { input; output } }>` as in `tool-demo.tsx`) and narrow with `Extract<…, { type: "tool-runCommand" }>`.
- **Several tool kinds.** A lookup table `tool name → { icon, running verb, done verb, failed verb }` keeps titles grammatical ("Reading", "Read", "Failed to read") — see `TOOLS` in `snippets/tool-row.tsx` and the per-tool verbs in `registry/examples/chain-of-thought-demo.tsx`.
- **Inside a summary.** Many calls under one heading = Chain of Thought: a `TraceCollapsible` whose `TraceCollapsibleContent keepMounted` holds a nested `Trace` of Tool lines.
- **Overlay instead of collapsible.** Dialog/Drawer/Popover triggers wrap the line exactly like `SheetTrigger` (`reference/components/trace/docs.official.md` → Dialog / Sheet).
- **Migrating an AI SDK Elements `tool.tsx` wrapper.** Use the prompt in `docs.official.md` → Migrating; it keeps the export names and maps `ToolHeader` to a trigger + line instead of a status Badge.

## 6. Accessibility

- A bare `TraceLine` is a `span` (text, not a tab stop). Inside `TraceCollapsibleTrigger` it becomes a real button with `aria-expanded` from Base UI; inside an `<a>` or `SheetTrigger` it takes that element's semantics.
- `TraceIcon` is `aria-hidden`, so the `TraceTitle` is the accessible name: write a sentence with the verb ("Failed to run pnpm lint"), not just the command. Status is color + motion, so the verb must carry it too.
- The running shimmer stops under reduced motion (`motion-reduce:shimmer-none` on `TraceTitle`).
- `CodeBlockCopyButton` has `aria-label` "Copy"/"Copied" and a polite live region.
- The approval `Item` has visible text buttons; keep the question in `ItemTitle` so screen readers hear what is being approved.
- In a `MessageScroller`, each new line is announced once when added (`trace/docs.official.md` → Accessibility).

## 7. Pitfalls

- **Collapsible before output exists.** Symptom: a chevron that opens an empty panel while the call runs. Cause: always rendering `TraceCollapsible` and conditionally rendering content. Fix: plain `TraceLine` until `output-available`/`output-error` (`chat.md` "Incorrect" example).
- **Making the line the trigger.** Symptom: the row is a `span` with no keyboard access, or a button inside a button. Cause: `SheetTrigger asChild` / `render={<TraceLine />}` habits. Fix: the trigger wraps the line as a child; Base UI uses `render`, never `asChild` (`.claude/skills/shadcn/rules/base-vs-radix.md`, `reference/guides/radix-habits-to-avoid.guide.md`). If you do render a trigger as a non-button element, add `nativeButton={false}`.
- **Approval rendered as a Trace row.** Symptom: Approve/Deny buttons inside a collapsible trigger (nested interactive content), or the question lost among activity rows. Fix: `Item` outside `Trace`; it ends the current run.
- **Passing SDK state as `status`.** Symptom: TypeScript error, or no styling. Cause: `status` only accepts `"running" | "error" | "pending"`. Fix: map with a function (`describeToolCall` in `snippets/tool-row.tsx`).
- **Forever-shimmering rows.** Symptom: "Running …" still animating after the reply ended or the user pressed Stop. Cause: deriving running from part state only. Fix: `running = streaming && state is input-*`; otherwise "Failed to run" (except client tools awaiting `addToolOutput`).
- **Chat does not continue after Approve.** Cause: missing `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses` on `useChat`. Fix: add it (`tool-approval.tsx`).
- **Hand-rolled `<pre>` for output, or recolored error block.** Fix: `CodeBlock` with `variant="destructive"` for errors.
- **Dimming done/denied rows with `opacity-*`.** `chat.md` forbids it; only a plan's `"pending"` status dims (built into `TraceLine`).
- **Demo imports that do not exist in your app.** Official demos import `createChat`/`getMessageText` from `@/registry/_support/lib/ai` (repo-internal). In a target project import `createChat` from `@shadcn/helpers/ai-sdk` (see `reference/guides/helpers/ai-sdk.official.md`; it returns a scripted chat with `.user()`, `.assistant()`, `.get()` and `.transport()`). `getMessageText` is not part of that package: copy the 6-line helper from `registry/_support/lib/ai.ts` or use your real `useChat` transport; for offline mocks copy the timer approach in `snippets/scripted-tool-run.tsx`.
- **`"use client"`.** The static demos have none; anything with `useChat`, state or handlers needs it in Next.js. In Vite, drop the directive (harmless either way).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/code-block.json` (trace pulls `collapsible`; code-block pulls `button`). For the approval prompt add `http://127.0.0.1:4319/r/item.json` (+ `separator`); for chat rows `message.json`, `bubble.json`; for long output `sheet.json`. There is no `tool.json`. Full list and manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`. Only if you use the AI SDK: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers` for scripted `createChat` mocks).
- [ ] Global CSS imports `shadcn/tailwind.css` (provides the `shimmer` utility used by running lines) and defines `--muted-foreground`, `--destructive`, `--input`, `--border`, `--ring` (`reference/theming/tokens.md`).
- [ ] No provider required. `TooltipProvider` only if you add tooltips.
- [ ] `"use client"` on the component that holds chat state (Next.js); nothing needed in Vite.
- [ ] Existing customized `components/ui/trace.tsx`, `code-block.tsx`, `item.tsx` in the target were not overwritten; diff first (`reference/target-project-snippet.md`).
