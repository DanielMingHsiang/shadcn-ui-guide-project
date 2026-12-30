---
component: sources
category: AI Elements
primitive: none
related: [trace, inline-citation, chain-of-thought, tool, message]
authored: true
---

# Sources — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/trace.tsx` (no `sources.tsx`; Sources is a composition)

## 1. When to use

Use **Sources** for the list of links the agent used for a reply, after the answer text: one `TraceCollapsible` whose trigger line says "Used 3 sources" (`GlobeIcon`), and whose `TraceCollapsibleContent` holds a nested `Trace` with one `<a target="_blank" rel="noreferrer">` per source wrapping its own `TraceLine` (title + sr-only "(opens in a new tab)" + trailing `ArrowUpRightIcon`). Data: the message's `source-url` parts, deduped by `url`. Rule: `.claude/skills/shadcn/rules/chat.md` → "Assistant activity uses Trace" (the "sources, each link wrapping its own line" example). Official demos: `registry/examples/sources-demo.tsx` (AI SDK + scripted `createChat`, dedupe) and `registry/examples/sources-basic.tsx` (static). Trace itself: `reference/components/trace/AI-GUIDE.md`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| A source attached to one claim inside the sentence | Inline Citation (`reference/ai-elements/inline-citation/AI-GUIDE.md`) |
| Searches/fetches as steps of the agent's work ("Searched …", "Read …") | Tool lines, or Chain of Thought for a summary (`reference/ai-elements/chain-of-thought/AI-GUIDE.md`) |
| Documents the user attached | Attachment |
| Rich result cards (image, snippet) | Item list or Card; Sources stays a compact line |
| One single source | Still Sources ("Used 1 source"), or an Inline Citation if it backs one sentence |

## 4. Styling & customization

- **Container width.** Constrain the outer `Trace` (`className="max-w-sm"` in `sources-basic.tsx`); lines are `w-fit max-w-full` and titles truncate.
- **Grammar.** "Used 1 source" / "Used N sources": pluralize yourself; the count is the accessible summary of what opens.
- **Icons.** Leading `TraceIcon` with `GlobeIcon` on the summary. Per-source leading icon is optional (`sources-basic.tsx` has it, `sources-demo.tsx` omits it); the trailing `TraceIcon` with `ArrowUpRightIcon` marks a new-tab link (`chat.md`: trailing icons only for links or overlays). Do not load remote favicons offline.
- **Open state.** Both demos pass `defaultOpen`; for long threads leave it closed. Controlled `open` on `TraceCollapsible` is typed so it also requires `onOpenChange`.
- **Title fallback.** `source.title ?? new URL(source.url).hostname` (title is optional on `source-url`).
- **Link focus ring.** `Trace` styles any direct child that wraps a `TraceLine` (rounded, `focus-visible:ring-3 ring-ring/50`), so a bare `<a>` needs no classes.
- **Tokens.** `--muted-foreground`, `--foreground` (hover), `--border` (content rule), `--ring`. See `reference/theming/tokens.md`.

## 7. Pitfalls

- **Duplicate key warning / repeated rows.** Cause: the agent cited the same page twice and you key by `url`. Fix: dedupe with `findIndex((other) => other.url === part.url) === index` before rendering (`sources-demo.tsx`).
- **No sources on the client.** Fix: `sendSources: true` on `toUIMessageStreamResponse()` in the route.
- **Hand-rolled Collapsible or a list of `<li>` links.** `chat.md` forbids it; use the Trace composition so it matches Tool/Reasoning rows.
- **Link as trigger, or line rendered as the link.** Symptom: span without keyboard access. Cause: `render={<TraceLine />}` / `asChild` habits. Fix: the `<a>` wraps the `TraceLine` as a child (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Missing new-tab notice.** Every new-tab link (target _blank) needs the sr-only "(opens in a new tab)" inside `TraceTitle`.
- **Rendering Sources before the text.** The demo renders text first, then Sources, inside one `MessageContent className="gap-4"`, and renders Sources only when `sources.length > 0` (no empty "Used 0 sources" line while the text streams).
- **`source-document` parts ignored.** Only `source-url` has a link; render documents as lines without `<a>` (title / filename) or skip them deliberately.
- **Demo imports.** `@/registry/_support/lib/ai` is repo-internal: import `createChat` from `@shadcn/helpers/ai-sdk` and copy `getMessageText` from `registry/_support/lib/ai.ts`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/trace.json` (pulls `collapsible`); for the chat turns add `message.json`, `bubble.json`, `button.json`. There is no `sources.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; with a chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers` for `writer.sourceUrl({ url, title })` mocks).
- [ ] Tokens defined: `--muted-foreground`, `--foreground`, `--border`, `--ring` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Next.js: the static list needs no directive; the `useChat` component needs `"use client"`. Vite: no directive.
- [ ] Existing customized `components/ui/trace.tsx`, `collapsible.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
