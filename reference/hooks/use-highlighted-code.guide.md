# useHighlightedCode (`hooks/use-highlighted-code.ts`) — authored guide

> Non-official. Source: `hooks/use-highlighted-code.ts` + `lib/highlighter.tsx` (installed with `code-block`). Registry items: `public/r/use-highlighted-code.json`, `public/r/highlighter.json`.

## What it does

`useHighlightedCode(value: string, language: string)` returns the code as highlighted lines (React nodes) using **shiki** with the JavaScript regex engine. Languages load lazily per call through `loadHighlighter(language)`. While code streams in (AI chat), only new lines are tokenized, continuing from the grammar state of the previous line, so long streaming blocks stay cheap.

## Used by

`components/ui/code-block.tsx` and the AI-related demos (`registry/examples/code-block-*.tsx`, message and chat demos). Prefer the `CodeBlock` component over calling the hook directly (`reference/components/code-block/AI-GUIDE.md`).

## Offline

Grammars are dynamic imports from the `shiki` npm package (`shiki/langs/*.mjs`), so no network access is needed. Supported languages are the keys in `lib/highlighter.tsx` (bash, css, diff, html, javascript, json, jsx, markdown, python, sql, tsx, typescript, …). Add a language by adding an import there.

## Caveats

- Until the grammar loads, the hook returns plain (unhighlighted) lines; render them so there is no layout jump.
- A trailing newline is dropped so it does not render an empty last line.
- Client only (effects + dynamic imports): call it from `"use client"` components.
