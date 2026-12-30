---
component: code-block
category: AI
primitive: none
related: [trace, message, bubble, tabs, collapsible, button]
authored: true
---

# Code Block — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/code-block.tsx` (+ `hooks/use-highlighted-code.ts`, `lib/highlighter.tsx`)

## 1. When to use

Use **CodeBlock** for code, terminal output, logs, JSON tool results and diffs: in chat messages, Trace steps, docs pages, dialogs. Optional header (title + actions), floating actions, line numbers, wrap, per-line variants (`added`, `removed`, `highlighted`), `size="sm"` for tool output and `variant="destructive"` for failures. The official chat rule routes code and tool output here (`.claude/skills/shadcn/rules/chat.md` → "Code and tool output use CodeBlock").

Highlighting is separate: `useHighlightedCode(code, language)` (client hook, Shiki JavaScript regex engine, no WASM) returns one React node per line for `CodeBlockLine`; `highlightCode(code, language)` from `@/lib/highlighter` does the same asynchronously in a Server Component. Hook details: `reference/hooks/use-highlighted-code.guide.md`.

| Need | Use instead |
|---|---|
| Inline code in a sentence | `<code>` / Typography inline code |
| Markdown message with fenced code | Streamdown with `components.code` routed to CodeBlock (`registry/examples/code-block-markdown.tsx`) |
| Collapsible tool step around the output | Trace + CodeBlock `size="sm"` (`registry/examples/code-block-trace.tsx`) |
| Several files | Tabs, one CodeBlock per `TabsContent` (`registry/examples/code-block-tabs.tsx`) |
| Editable code | A real editor; CodeBlock is read-only |

## 4. Styling & customization

- **String vs lines.** A string child renders as one text node (cheapest while streaming). Pass `CodeBlockLine` children when you need highlighting or line variants. `lineNumbers` splits a string child into lines for you; `startLine` sets the first number (CSS counters, not copied with a selection).
- **Highlighting + line variants + header + copy in one wrapper:** `snippets/code-file.tsx` (`CodeFile` maps hook output index → `CodeBlockLine variant`). Official single-feature demos: `registry/examples/code-block-highlighting.tsx`, `registry/examples/code-block-diff.tsx`, `registry/examples/code-block-highlighted-lines.tsx`.
- **Languages.** Edit the `languages` map (dynamic `shiki/langs/*.mjs` imports) and `aliases` in `lib/highlighter.tsx`. Shipped: bash, css, diff, html, javascript, json, jsx, markdown, python, sql, tsx, typescript, yaml (+ aliases js, ts, sh, shell, zsh, py, md, yml). Unknown language = plain text, no error. `"ansi"` renders terminal colors (`registry/examples/code-block-ansi.tsx`).
- **Theme.** Tokens carry both `github-light` and `github-dark` colors as CSS variables and switch with `text-(--shiki-light) dark:text-(--shiki-dark)`, so dark mode follows the `.dark` class (`@custom-variant dark` in the global CSS). To change themes, edit `getHighlighter()` and the `themes` option in `lib/highlighter.tsx` together.
- **Height and wrap.** Cap with `className="max-h-72"` on `CodeBlockContent`; it scrolls with `scroll-fade-x` (and `scroll-fade-y` when `wrap`). Show more: cap while collapsed plus a `CodeBlockFooter` button with `aria-expanded`/`aria-controls` (`registry/examples/code-block-show-more.tsx`).
- **Actions.** `CodeBlockActions` inside the header sits at the end; as a direct child of `CodeBlock` it floats top-end and appears on hover/focus (always visible on coarse pointers). `CodeBlockCopyButton` requires `value` and accepts Button props (default ghost `icon-xs`).
- **Utilities** `scroll-fade-x/-y` come from `shadcn/tailwind.css`; `scrollbar-thin` is Tailwind v4.
- **Tokens:** `--input`, `--ring`, `--muted`, `--muted-foreground`, `--destructive`, `--foreground` (`reference/theming/tokens.md`).
- **RTL:** content is always `dir="ltr"`; the header uses logical `ms-auto`/`end-2`, so it follows the page direction (`registry/examples/code-block-rtl.tsx`).

## 7. Pitfalls

- **`Cannot find module '@/hooks/use-highlighted-code'` after installing `code-block.json`.** Cause: the local registry item contains only `components/ui/code-block.tsx` and `button.tsx`, although the official docs say the hook is installed too. Fix: also add `use-highlighted-code.json` (it carries `hooks/use-highlighted-code.ts` + `lib/highlighter.tsx` and the `shiki` dependency).
- **Hook error in a Server Component.** `useHighlightedCode` uses state/effects. Fix: call it from a `"use client"` component, or use `await highlightCode(code, lang)` on the server (`docs.official.md` → Server Rendering). Vite: hook only.
- **Code flashes unhighlighted.** Expected: the hook returns plain lines until the grammar loads. Render them as-is; do not show a spinner instead.
- **Highlighting silently missing.** Cause: language not in `lib/highlighter.tsx` (e.g. `go`, `rust`). Fix: add `go: () => import("shiki/langs/go.mjs")` to the map.
- **Line numbers / diff markers missing on custom lines.** Cause: lines rendered as plain `span`/`div`. Fix: each line must be a `CodeBlockLine` directly inside `CodeBlockContent`.
- **Copy button does nothing.** Cause: `navigator.clipboard` is only available in secure contexts (HTTPS or localhost); on an intranet `http://` host it is undefined. The button's `.catch` does not cover that case. Fix: serve over HTTPS/localhost, or pass your own `onClick` fallback and keep `value` accurate.
- **Copy enabled on half-streamed code.** Fix: disable `CodeBlockCopyButton` while `useIsCodeFenceIncomplete()` (from `streamdown`) is true; it only works when Streamdown gets `isAnimating`.
- **Copying the markdown demo fails to compile.** `registry/examples/code-block-markdown.tsx` imports `@/registry/_support/lib/ai` (demo-only chat transport). Fix: replace with your own `useChat` setup.
- **Focus trap feel.** `CodeBlockContent` has `tabIndex={0}` for keyboard scrolling; pass `tabIndex={-1}` for tiny non-scrolling snippets.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/code-block.json` (contains `button`) and, for highlighting, `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/use-highlighted-code.json`. Manual fallback: [deps.md](deps.md) plus copy `hooks/use-highlighted-code.ts` and `lib/highlighter.tsx`.
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; `shiki` for highlighting (grammars and themes are bundled as dynamic imports from the package, no network). `streamdown` only for markdown rendering.
- [ ] Global CSS imports `shadcn/tailwind.css` (`scroll-fade-*`) and defines `@custom-variant dark` plus the tokens above (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] The target's existing `components/ui/code-block.tsx`, `hooks/use-highlighted-code.ts` and `lib/highlighter.tsx` (often edited for languages) were not overwritten; diff first (`reference/target-project-snippet.md`).
