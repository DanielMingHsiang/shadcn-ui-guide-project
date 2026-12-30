---
component: checkpoint
category: AI Elements
primitive: none
related: [marker, button, message, chat, tool]
authored: true
---

# Checkpoint — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/marker.tsx` + `components/ui/button.tsx` (no `checkpoint.tsx`; Checkpoint is a composition)

## 1. When to use

Use **Checkpoint** to mark a turn the reader can return to ("Button renamed" after the agent's edit). It is a `Marker variant="separator"` rendered after that message, with a `Button size="xs" variant="outline"` "Restore" inside `MarkerContent`. Restore keeps that turn and drops every later message (`setMessages(messages.slice(0, index + 1))`). Rule: `.claude/skills/shadcn/rules/chat.md` → "A checkpoint marks a turn the reader can return to". Official demo: `registry/examples/checkpoint-demo.tsx` (AI SDK + scripted `createChat`, checkpoint carried as a `data-checkpoint` part).

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| A date divider or system note ("Sarah joined") with no action | Marker alone (`reference/components/marker/AI-GUIDE.md`) |
| What the agent did (ran, read, edited) | Tool / Trace line (`reference/ai-elements/tool/AI-GUIDE.md`) |
| Ask before an action runs (Approve / Deny) | Confirmation (an `Item`; `reference/ai-elements/confirmation/AI-GUIDE.md`) |
| Undo a file change on disk, not the conversation | Your own action Button in the tool row's content; Checkpoint only rewinds messages |
| Regenerate the last answer | `regenerate()` from `useChat` on a Button in the message footer |

## 4. Styling & customization

- **Layout.** Keep `variant="separator"` (rules drawn with `before:`/`after:` on the Marker, `--border`). Put label and button in one `MarkerContent className="inline-flex items-center gap-2"` so they stay centered between the rules (demo).
- **Button.** `size="xs"` + `variant="outline"` per the docs; give it an accessible name that names the point (`aria-label={`Restore to ${label}`}`), since several "Restore" buttons appear in one thread.
- **Hide Restore on the last turn.** Nothing to drop after it; the demo renders the button only when `index < messages.length - 1`.
- **Icon.** Optional leading `MarkerIcon` (`aria-hidden`, `size-4`) before `MarkerContent`, e.g. `BookmarkIcon` from lucide-react.
- **Color/text.** Marker text is `text-sm text-muted-foreground`; do not restyle it into a colored badge. Tokens: `--muted-foreground`, `--border` (Marker); `--border`, `--background`, `--muted`, `--input` (outline Button). See `reference/theming/tokens.md`.
- **Data model.** Write the checkpoint as a data part on the assistant turn (`writer.data({ type: "data-checkpoint", id, data: { label } })`) and type it with `UIMessage<unknown, { checkpoint: { label: string } }>`; reusing the same `id` updates that checkpoint in place instead of adding a second one.

## 7. Pitfalls

- **Separator + span hand-rolled.** Symptom: misaligned rules, different text color than other dividers. Cause: `<Separator/> <span/> <Separator/>`. Fix: `Marker variant="separator"` (`chat.md` → "System notes and dividers use Marker").
- **Restore drops the checkpoint turn itself.** Symptom: the restored point disappears. Cause: `slice(0, index)`. Fix: `slice(0, index + 1)` (keep the turn, drop the rest).
- **Restoring during a stream.** Symptom: the stream keeps writing into a message you removed. Cause: calling `setMessages` while `status` is `"streaming"`. Fix: call `stop()` first, or disable Restore while busy (`status === "submitted" || status === "streaming"`).
- **Server state not rewound.** Symptom: the next reply still "remembers" dropped turns. Cause: your backend persists the thread separately. Fix: send the truncated `messages` on the next request (default `useChat` behavior) and also truncate any server-side store.
- **Radix habits.** `<Button asChild>` does not exist in Base UI; use `render` with `nativeButton={false}` when the button renders a non-button element (`.claude/skills/shadcn/rules/base-vs-radix.md`, `reference/guides/radix-habits-to-avoid.guide.md`). A Restore that also needs a tooltip (AI SDK Elements `CheckpointTrigger tooltip`) wraps the Button with `TooltipTrigger render={<Button … />}`, not `asChild`.
- **Demo imports that do not exist in your app.** The demo imports `createChat`/`getMessageText` from `@/registry/_support/lib/ai` (repo-internal). In a target project import `createChat` from `@shadcn/helpers/ai-sdk`; `getMessageText` is not in that package, so copy the helper from `registry/_support/lib/ai.ts`. `chat.next(messages)` returns the next scripted user turn (used by the demo's Continue button).
- **`"use client"`.** Anything with `useChat`/handlers needs it in Next.js; in Vite drop it.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/marker.json http://127.0.0.1:4319/r/button.json` (+ `message.json`, `bubble.json` for the turns, as in the demo). There is no `checkpoint.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`; for the chat: `ai`, `@ai-sdk/react` (+ `@shadcn/helpers` for scripted offline mocks).
- [ ] Tokens defined: `--muted-foreground`, `--border`, `--background`, `--muted`, `--input`, `--ring` (`reference/theming/tokens.md`).
- [ ] No provider required (`TooltipProvider` only if you add a tooltip).
- [ ] Next.js: `"use client"` on the component calling `useChat`. Vite: no directive needed.
- [ ] Existing customized `components/ui/marker.tsx`, `button.tsx`, `message.tsx`, `bubble.tsx` in the target were not overwritten; diff first (`reference/target-project-snippet.md`).
