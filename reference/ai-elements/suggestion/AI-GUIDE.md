---
component: ai-elements/suggestion
category: AI Elements
primitive: none
related: [button, input-group, message, bubble]
authored: true
---

# Suggestion (AI Elements) — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: no single file; a composition of `components/ui/button.tsx` (the demo also uses `input-group`, `message`, `bubble`; see deps.md)

AI Elements are **patterns, not components**: there is no `Suggestion` export. Upstream previews use the `base-rhea` style; this repo renders them with `base-nova`.

## 1. When to use

Use **Suggestion** for prompts the person can send in one click: starter questions on an empty chat, follow-ups after a reply. Each suggestion is an outline `Button` whose label **is** the message; a row of them sits above the Prompt Input and scrolls sideways when it overflows. Official demo: `registry/examples/suggestion-demo.tsx`. Official rule: `.claude/skills/shadcn/rules/chat.md` ("A suggestion is a Button that sends its label with `sendMessage({ text })`").

```tsx
<div className="flex scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain">
  {suggestions.map((s) => (
    <Button key={s} variant="outline" size="sm" className="shrink-0" onClick={() => sendMessage({ text: s })}>
      {s}
    </Button>
  ))}
</div>
```

| Need | Use instead |
|---|---|
| Filters / single selection that stays selected | ToggleGroup |
| Tags or removable values | Badge / Attachment chips |
| Fill the field for editing instead of sending | A Button that calls `setText(label)` and focuses the textarea (not a Suggestion) |
| A searchable list of commands or prompts | Command / Combobox |
| A scripted next turn in an offline demo | `chat.next(messages)` from `@shadcn/helpers/ai-sdk` (see `registry/examples/chat-demo.tsx`) |

Working wiring with `useChat` and the offline scripted transport (no API key): `reference/ai-elements/chat/snippets/scripted-chat.tsx`.

## 4. Styling & customization

- **Row**: `scroll-fade-x` fades the edge that has more content (utility from `shadcn/tailwind.css`, `reference/guides/utils/scroll-fade.official.md`); `scrollbar-none` hides the bar (Tailwind v4.3 utility); `overscroll-x-contain` stops the page from swiping back. `shrink-0` on each Button keeps labels on one line.
- **Wrap instead of scroll**: `flex flex-wrap gap-2` (no fade/scroll classes) for a few short items on wide layouts.
- **Button look**: stick to `variant="outline"` `size="sm"`; `variant="ghost"` for a quieter follow-up row. Leading icon with `data-icon="inline-start"`, no size classes (`.claude/skills/shadcn/rules/icons.md`).
- **Busy state**: disable the row while `status` is `"submitted"` / `"streaming"`; hide starter suggestions once the thread has messages.
- **Tokens**: Button outline uses `--background`, `--border`, `--input`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Suggestion sends the draft text instead of its label.** Cause: the row sits inside the prompt `<form>` and someone passed a submit type to the Button, so the form's `onSubmit` sends the textarea. (Base UI `Button` defaults to a plain button; `internals/use-button/useButton.js` sets it.) Fix: keep the row outside the form (as the demo does) and send the label from `onClick`.
- **Label rewritten before sending** (e.g. sending an internal prompt id). The label is the message; send it as is so the transcript matches what the person clicked.
- **Double sends while streaming.** Fix: disable the buttons while busy, or guard in `send()`.
- **Labels wrap into tall pills / row squashes them.** Fix: `shrink-0` on each Button.
- **Using ScrollArea for the row** (AI SDK Elements habit). Fix: plain div with `overflow-x-auto scroll-fade-x` (official migration prompt in `docs.official.md`).
- **Radix-era `asChild` to render suggestions as links.** Fix: `render={<a href="…" />}` with `nativeButton={false}` on Button (`.claude/skills/shadcn/rules/base-vs-radix.md`), though a suggestion should normally send, not navigate.

## 8. Offline integration checklist

- [ ] Install the ui items (all exist in `public/r/`): `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/button.json` (the demo's full set incl. `input-group`, `message`, `bubble` is in [deps.md](deps.md)).
- [ ] npm packages from the mirror: `@base-ui/react`, `class-variance-authority`, `cn`; AI wiring: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers` for offline demos; no API key).
- [ ] Global CSS imports `shadcn/tailwind.css` (`scroll-fade-x`); Tailwind v4.3+ for `scrollbar-none`; tokens per `reference/theming/tokens.md`.
- [ ] The component holding `onClick` handlers is a client component (`"use client"` in Next.js; nothing in Vite). No provider.
- [ ] Existing `components/ui/button.tsx` in the target was not overwritten; diff first (`reference/target-project-snippet.md`).
