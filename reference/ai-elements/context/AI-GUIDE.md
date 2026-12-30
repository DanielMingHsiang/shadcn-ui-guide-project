---
component: context
category: AI Elements
primitive: none
related: [hover-card, progress, button, model-selector, prompt-input]
authored: true
---

# Context — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/hover-card.tsx` + `components/ui/progress.tsx` (no `context.tsx`; Context is a composition)

## 1. When to use

Use **Context** to show how much of the model's context window the conversation has used: a `HoverCard` whose trigger is an outline `Button size="sm"` ("8% context") and whose content is a header row (used / limit), a `Progress` and optional per-kind rows (input, output, reasoning). Rule: `.claude/skills/shadcn/rules/chat.md` → "Context usage is a HoverCard with Progress, read from message metadata usage". Official demo with static numbers: `registry/examples/context-demo.tsx`. Reading the numbers from message metadata, offline: `snippets/context-from-metadata.tsx`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| A label-only hint on an icon button | Tooltip |
| Details the user must reach on touch, or with buttons inside (e.g. "Compact conversation") | Popover on a Button (HoverCard opens on mouse hover and keyboard focus, not on tap) |
| Upload progress of an attachment | Attachment `state` (built-in shimmer), not Progress |
| Steps completed in a plan ("2 of 5") | Plan (`reference/ai-elements/plan/AI-GUIDE.md`) |
| Pick the model whose window you show | Model Selector, placed next to Context in the prompt toolbar |

## 4. Styling & customization

- **Trigger.** `HoverCardTrigger render={<Button variant="outline" size="sm" />}` with `delay={10}` and `closeDelay={100}` (Base UI defaults are 600 ms / 300 ms, verified in `PreviewCardTrigger.d.ts`). The trigger renders an `<a>` by default; the `render` swaps it for a real, focusable button.
- **Card width/layout.** `HoverCardContent className="flex w-64 flex-col gap-3"`; position with `side` / `align` / `sideOffset` on `HoverCardContent` (defaults bottom / center / 4). In a bottom prompt toolbar use `side="top"`.
- **Progress.** `Progress value={percent} aria-label="Context used"`. `value` is required (`number | null`, `null` = indeterminate) and `max` defaults to 100, so either pass a 0–100 percent or pass `value={used}` with `max={limit}`. Clamp the percent; token counts can exceed the configured limit.
- **Warning color.** The indicator is `bg-primary`; recolor through the slot from the root, e.g. `className="**:data-[slot=progress-indicator]:bg-destructive"` above 90% (`snippets/context-from-metadata.tsx`). Do not fork `progress.tsx` for this.
- **Numbers.** Format as "9.7k / 128k" (`formatTokens` in the demo) and use `tabular-nums` so the header does not jitter while tokens stream.
- **Tokens.** `--popover`, `--popover-foreground`, `--foreground` (card ring), `--primary`, `--muted` (progress), `--muted-foreground`, `--border`, `--input` (outline Button). See `reference/theming/tokens.md`.

## 7. Pitfalls

- **Summing usage over all messages.** Symptom: the meter climbs far past the real size. Cause: each turn's `inputTokens` already includes the whole history. Fix: read the latest assistant message's `metadata.usage` (input + output), as in the snippet.
- **No usage on the client.** Symptom: always 0%. Cause: the AI SDK does not attach usage by default. Fix: return `{ usage: part.totalUsage }` from `messageMetadata` when `part.type === "finish"` in your route (docs → AI SDK), and type the message `UIMessage<{ usage?: … }>`.
- **Expecting the limit from the SDK.** It is not sent; set it from the model you call (a constant or a lookup keyed by the selected model id).
- **Trigger without focus / Badge trigger.** Symptom: keyboard users cannot open it. Cause: rendering a `Badge` or a `span` as the trigger. Fix: `render={<Button … />}` (migration prompt in `docs.official.md`).
- **Radix habits.** `HoverCardTrigger asChild` and Radix `openDelay` do not exist here: use `render` and `delay` (`.claude/skills/shadcn/rules/base-vs-radix.md`, `reference/guides/radix-habits-to-avoid.guide.md`).
- **Interactive content in the card.** Hover cards are hover/focus surfaces; put actions in a Popover instead (`reference/components/hover-card/AI-GUIDE.md`).
- **Locale of the formatted value.** `Progress` formats its value with `Intl.NumberFormat` (`locale` prop; `en-US` while server rendering, the runtime locale after hydration, per `ProgressRoot.d.ts`). Pass `locale` explicitly if you render `ProgressValue` in a non-English app.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/hover-card.json http://127.0.0.1:4319/r/progress.json http://127.0.0.1:4319/r/button.json`. There is no `context.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`; for metadata from a chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers` for scripted offline mocks, `createChat` from `@shadcn/helpers/ai-sdk`).
- [ ] Tokens defined: `--popover`, `--popover-foreground`, `--primary`, `--muted`, `--muted-foreground`, `--border`, `--input`, `--ring` (`reference/theming/tokens.md`); global CSS imports `tw-animate-css` and `shadcn/tailwind.css` (as `app/globals.css` here) for the open/close animation classes.
- [ ] No provider required.
- [ ] Next.js: `components/ui/hover-card.tsx` and `progress.tsx` already carry `"use client"`; add it to your component only when it uses hooks (`useChat`). Vite: ignore the directive.
- [ ] Existing customized `components/ui/hover-card.tsx`, `progress.tsx`, `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
