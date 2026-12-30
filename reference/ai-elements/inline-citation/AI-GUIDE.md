---
component: inline-citation
category: AI Elements
primitive: none
related: [hover-card, button, sources, message]
authored: true
---

# Inline Citation — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/hover-card.tsx` + `components/ui/button.tsx` (no `inline-citation.tsx`; Inline Citation is a composition)

## 1. When to use

Use **Inline Citation** for a source that sits inside the sentence it supports: a short `Button variant="secondary" size="xs"` showing the hostname, which opens a `HoverCard` with the title, an optional description, and a link that opens in a new tab. The data is a `source-url` part (`sourceId`, `url`, optional `title`). Rule: `.claude/skills/shadcn/rules/chat.md` → "An inline citation is a HoverCard on a short Button in the sentence, from a source-url part". Official demo (hard-coded sentences): `registry/examples/inline-citation-demo.tsx`. Placing streamed `source-url` parts at `[n]` markers in the model's text, offline: `snippets/cited-answer.tsx`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| A list of all sources after the answer ("Used 3 sources") | Sources (`reference/ai-elements/sources/AI-GUIDE.md`) |
| A plain link with no preview | `<a>` in the text (Markdown link) |
| A label-only hint | Tooltip |
| Several sources for one claim, with paging | One Citation per source side by side; a Carousel inside a hover card is not reachable on touch |
| Preview that must work on tap | Popover on the Button |

## 4. Styling & customization

- **Trigger.** `HoverCardTrigger render={<Button variant="secondary" size="xs" />}` with `delay={10}` and `closeDelay={100}` (Base UI defaults 600 / 300 ms). Label = hostname without `www.` (`new URL(url).hostname.replace(/^www\./, "")`); fall back to it when `title` is missing.
- **Card.** `HoverCardContent className="flex w-64 flex-col gap-1"`: `font-medium` title, `text-muted-foreground` description, link `text-xs text-muted-foreground underline-offset-4 hover:underline` with `<span className="sr-only"> (opens in a new tab)</span>`. Default placement is `side="bottom"`, `align="center"`; change via `side` / `align` on `HoverCardContent`.
- **In running text.** The Button is `inline-flex`; keep a space before it (`{" "}` in JSX) and let the paragraph use `leading-relaxed` so the xs button does not push lines apart (demo container).
- **Numbered style.** If you prefer "[1]" chips, keep the same Button and put the number as the label, but put the hostname in an `aria-label` so the accessible name is meaningful.
- **Tokens.** `--secondary`, `--secondary-foreground` (trigger); `--popover`, `--popover-foreground`, `--muted-foreground` (card). See `reference/theming/tokens.md`.

## 7. Pitfalls

- **Badge as trigger.** Symptom: keyboard users cannot reach or open the card. Cause: AI SDK Elements used a `Badge` (a span). Fix: `render={<Button variant="secondary" size="xs" />}` (migration prompt in `docs.official.md`).
- **`asChild` / `openDelay`.** Radix props; Base UI uses `render`, `delay`, `closeDelay` (`.claude/skills/shadcn/rules/base-vs-radix.md`, `reference/guides/radix-habits-to-avoid.guide.md`).
- **Sources never arrive.** Cause: the route does not forward them. Fix: `sendSources: true` on `toUIMessageStreamResponse()`, or write `{ type: "source-url", … }` parts yourself (docs → AI SDK).
- **Citations don't line up with claims.** `source-url` parts are separate from text parts; the SDK does not place them. Fix: have the model emit markers (`[1]`) and map marker n to the n-th source part (snippet), or render Sources after the answer instead.
- **Duplicate URLs.** The same page can be cited twice; dedupe by `url` when building a list, but inline markers may legitimately repeat a source.
- **Links inside the card unreachable on touch.** Hover cards open on mouse hover and keyboard focus only (Base UI preview card trigger is mouse-only for hover). Keep the citation itself useful without the card, or use a Popover.
- **Missing new-tab notice.** Every `target="_blank"` link gets the sr-only "(opens in a new tab)" text.
- **Demo/remote data.** The demo cites live websites; offline that is fine for rendering (links simply don't load). Do not fetch favicons or OG images from remote URLs.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/hover-card.json http://127.0.0.1:4319/r/button.json`. There is no `inline-citation.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`; with a chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers` for scripted `createChat` mocks with `writer.sourceUrl({ url, title })`).
- [ ] Tokens defined: `--secondary`, `--secondary-foreground`, `--popover`, `--popover-foreground`, `--muted-foreground`, `--ring` (`reference/theming/tokens.md`); global CSS imports `tw-animate-css` for the card animation.
- [ ] No provider required.
- [ ] Next.js: `components/ui/hover-card.tsx` carries `"use client"`; add the directive to your own component when it uses `useChat` or state (the official demo marks itself `"use client"`). Vite: ignore the directive.
- [ ] Existing customized `components/ui/hover-card.tsx`, `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
