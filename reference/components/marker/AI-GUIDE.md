---
component: marker
category: AI
primitive: "@base-ui/react/use-render"
related: [message, message-scroller, trace, separator, spinner]
authored: true
---

# Marker — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/marker.tsx`

## 1. When to use

Use **Marker** for a one-line note inside a conversation: a system note ("Sarah joined the conversation"), a progress line ("Compacting conversation…"), a date divider ("Today"), a bordered status row, or a checkpoint divider with a restore button. Parts: `Marker` (root, `variant`, `render`) → `MarkerIcon` (decorative, `aria-hidden`) + `MarkerContent` (the text). Official rule: `.claude/skills/shadcn/rules/chat.md` → "System notes and dividers use Marker".

| Need | Use instead |
|---|---|
| What the assistant did (reasoning, a tool call, sources, file reads) | Trace (`TraceLine`), not Marker |
| A plain unlabeled rule between sections outside chat | Separator |
| A message from a person or the assistant | Message + Bubble |
| A pending tool approval | Item with Approve/Deny actions (see `.claude/skills/shadcn/rules/chat.md`) |
| A toast-style transient notice | Sonner / Toast |

Official demos: `registry/examples/marker-variants.tsx`, `registry/examples/marker-status.tsx`, `registry/examples/marker-shimmer.tsx`, `registry/examples/marker-separator.tsx`, `registry/examples/marker-link-button.tsx`. Inside a thread, wrap each Marker in a `MessageScrollerItem`; a "joined" marker can be the `scrollAnchor` of a group-chat turn (`registry/examples/message-scroller-group-chat.tsx`).

## 4. Styling & customization

- **Variants** (`markerVariants`, exported for reuse): `default` (inline row), `border` (adds `border-b pb-2`), `separator` (centered label with `before:`/`after:` 1px `bg-border` rules). There is no default variant in the cva config; the component passes `variant="default"` itself.
- **Base look**: `text-sm text-muted-foreground`, `gap-2`, svg auto-sized to `size-4` unless the icon has its own `size-*` class. Links inside get underline and `hover:text-foreground`.
- **State/slots**: root renders through Base UI `useRender`, so it gets `data-slot="marker"` and `data-variant` from its state; children are `data-slot="marker-icon"` / `"marker-content"`. Target with `group-data-[variant=separator]/marker:…`.
- **Streaming text**: add the `shimmer` utility to `MarkerContent` (from `shadcn/tailwind.css`; see `reference/guides/utils/shimmer.official.md`), plus a `Spinner` in `MarkerIcon`. Do not write custom keyframes (`.claude/skills/shadcn/rules/styling.md`).
- **Stacked icon**: `className="flex-col"` on `Marker` puts the icon above the text (`registry/examples/marker-icon.tsx`).
- **Polymorphic**: `render={<a href="…" />}` or `render={<button type="button" />}` makes the whole row interactive (`registry/examples/marker-link-button.tsx`).
- **Tokens**: `--muted-foreground`, `--foreground`, `--border` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Hand-built divider.** Symptom: `Separator` + centered `span` + `Separator` drift out of alignment. Fix: `<Marker variant="separator"><MarkerContent>Today</MarkerContent></Marker>`.
- **Label not announced.** Cause: `role="separator"` on a labeled divider makes its content presentational. Fix: no role on labeled separators; use `role="separator"` only on text-less dividers.
- **Progress line silent for screen readers.** Fix: `role="status"` on the `Marker` (it forwards `role`) for "Thinking…" / running lines.
- **Icon-only marker announced as empty.** Cause: `MarkerIcon` is `aria-hidden`. Fix: add visible text or an `aria-label` on `Marker`.
- **Using Marker for tool calls / reasoning.** Symptom: inconsistent rows, no expand. Fix: Trace (`reference/components/trace/AI-GUIDE.md`).
- **`asChild` from Radix-era code.** Symptom: TypeScript error or the child rendered inside a div. Fix: `render={<a href="/files" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Dimming done/pending markers with `opacity-*`.** Fix: keep the muted default; change the text instead.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/marker.json`. Manual fallback: [deps.md](deps.md).
- [ ] npm packages from the mirror: `@base-ui/react`, `class-variance-authority`, `cn` (demos also use `lucide-react`; status rows use the `spinner` item: `http://127.0.0.1:4319/r/spinner.json`).
- [ ] Global CSS imports `shadcn/tailwind.css` if you use `shimmer`; tokens `--muted-foreground`, `--foreground`, `--border` exist (`reference/theming/tokens.md`).
- [ ] No provider. The file ships without a `"use client"` directive (as upstream); markers normally render inside client chat components, so nothing extra is needed. In Vite the directive question does not apply.
- [ ] The target's existing `components/ui/marker.tsx` was not overwritten; diff first (`reference/target-project-snippet.md`).
