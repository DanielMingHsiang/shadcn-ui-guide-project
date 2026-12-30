---
component: test-results
category: AI Elements
primitive: none
related: [trace, code-block, tool, terminal, stack-trace]
authored: true
---

# Test Results — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` + `components/ui/code-block.tsx` (no `test-results.tsx`; Test Results is a composition)

## 1. When to use

Use **Test Results** for a test run by the agent: a summary `TraceCollapsible` ("Ran 5 tests, 1 failed", `FlaskConicalIcon`, `status="error"` when anything failed) whose content is a nested `Trace` of suites (one `TraceCollapsible` per file, `FileCodeIcon`, "payment.test.ts, 2 tests, 1 failed"), each holding a `Trace` of tests. A passed test is a bare `TraceLine` with `CheckIcon`; a skipped one uses `CircleDashedIcon` and "Skipped …"; a failed one is a `TraceCollapsible` (`XIcon`, `status="error"`) with the error in `CodeBlock size="sm"` > `CodeBlockContent wrap className="max-h-64"`. Official demos: `registry/examples/test-results-basic.tsx` (one flat list), `registry/examples/test-results-suites.tsx` (suites, skipped tests), `registry/examples/test-results-demo.tsx` (AI SDK: a `runTests` tool part, running/failed states, `countTests`/`formatCounts` helpers). Tool-state mapping: `reference/ai-elements/tool/AI-GUIDE.md`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| Raw runner output only (`pnpm test` log, exit code) | Terminal (`reference/ai-elements/terminal/AI-GUIDE.md`) |
| One thrown error with navigable frames | Stack Trace (`reference/ai-elements/stack-trace/AI-GUIDE.md`) |
| A CI dashboard with history, durations, sorting | Table / Data Table, not Trace |
| Planned checks not run yet ("2 of 5") | Plan (`status="pending"` steps) |

## 4. Styling & customization

- **Counts in the title.** `formatCounts` joins "N tests", "N failed", "N skipped", omitting zeros; the summary is "Ran " + that. Status words and color agree: anything failed → `status="error"` on that line and every ancestor line.
- **What opens.** Summary `defaultOpen={failed > 0}`; each suite `defaultOpen={counts.failed > 0}`; failed tests `defaultOpen` in the demo (closed in `test-results-suites.tsx`). Passed suites stay closed.
- **`keepMounted`.** The demo sets it on summary and suite contents so nested open state survives closing a parent.
- **Error block.** Pass the error string (message + location) to `CodeBlockContent`; keep `size="sm"` and `max-h-64`. Use the default (not destructive) CodeBlock: the red line above already marks failure, as the demos do.
- **Duration.** Put "1.2s" in `TraceDescription` after the title (`tabular-nums`, never truncates) rather than inside the title text.
- **Skipped/pending visuals.** Do not dim skipped tests with `opacity-*` (`chat.md`); the icon and the word "Skipped" carry it.
- **Tokens.** `--muted-foreground`, `--foreground`, `--destructive`, `--input`, `--border`, `--ring`. See `reference/theming/tokens.md`.

## 7. Pitfalls

- **Collapsible for passed tests.** Symptom: chevrons that open nothing. Fix: a passed or skipped test is a `TraceLine`; only tests with an error get a `TraceCollapsible` (`chat.md`: a trigger always has content).
- **Parent says "Ran" in neutral color while a child failed.** Set each summary line's status from its children yourself (`chat.md` → summaries).
- **Rendering before output exists.** While the tool part is not `output-available`, render one `TraceLine` "Running pnpm test …" (`status="running"` while streaming, `"error"` + "Failed to run" after) — `TestResultsRow` in `test-results-demo.tsx`.
- **Duplicate keys.** Test names repeat across suites; key tests by name within a suite only, suites by file name (or use ids from your runner).
- **Huge runs.** Hundreds of passed tests make the tree unusable; list failed and skipped tests and summarize passes per suite ("12 passed").
- **Radix habits / nested buttons.** No `asChild`; triggers wrap lines, and rerun/copy buttons sit next to triggers, not inside (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Demo imports.** Use `createChat` from `@shadcn/helpers/ai-sdk` (script a run with `writer.tool("runTests", { input }).sleep(1500).output({ suites })`) and copy `getMessageText` from `registry/_support/lib/ai.ts`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/code-block.json` (trace pulls `collapsible`); for the chat demo add `message.json`, `bubble.json`, `button.json`. There is no `test-results.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; with a chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers`).
- [ ] Global CSS imports `shadcn/tailwind.css` (`shimmer` on the running line); tokens `--muted-foreground`, `--foreground`, `--destructive`, `--input`, `--border`, `--ring` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Next.js: static results need no directive; the `useChat` component needs `"use client"`. Vite: no directive.
- [ ] Existing customized `components/ui/trace.tsx`, `code-block.tsx`, `collapsible.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
