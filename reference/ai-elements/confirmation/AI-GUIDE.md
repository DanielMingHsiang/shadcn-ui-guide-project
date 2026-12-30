---
component: confirmation
category: AI Elements
primitive: none
related: [item, button, tool, trace, alert-dialog]
authored: true
---

# Confirmation — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/item.tsx` + `components/ui/button.tsx` (no `confirmation.tsx`)

## 1. When to use

Use **Confirmation** when a tool part is `approval-requested`: ask the person yes/no inline in the assistant message before the tool runs. It is an `Item variant="outline" size="sm"` with `ItemMedia variant="icon"`, the question in `ItemTitle` (+ `ItemDescription`), and Deny / Approve `Button size="sm"` in `ItemActions`. It sits outside `Trace`; once answered, the call becomes a Tool line again (`.claude/skills/shadcn/rules/chat.md`). Upstream previews use base-rhea; here base-nova.

| Need | Use instead |
|---|---|
| The tool call itself (running / ran / failed / denied) | Tool (`reference/ai-elements/tool/AI-GUIDE.md`) |
| A blocking app-level "are you sure?" not tied to a chat turn | AlertDialog |
| A non-blocking notice | Toast / Sonner |
| A yes/no form control | Field + Switch / RadioGroup |

Demos: `registry/examples/confirmation-demo.tsx` (AI SDK, scripted approval), `registry/examples/tool-approval.tsx` (same flow from the Tool page). Offline, no-SDK version of the whole flow: `reference/ai-elements/tool/snippets/approval-flow.tsx`.

## 4. Styling & customization

- **Layout.** `variant="outline"` gives the bordered card look; `size="sm"` matches the docs. Deny is `variant="outline"`, Approve is the default variant, Approve last (rightmost).
- **Wording.** Title as a question with the concrete action ("Run rm -rf dist?"); description for consequence/scope ("The command runs in this project.").
- **Wiring (AI SDK).** Answer with `addToolApprovalResponse({ id: part.approval.id, approved })` and pass `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses` to `useChat` so the chat continues once every approval is answered. Approve streams the tool output; Deny streams `output-denied`.
- **Scripted mocks.** With `createChat` from `@shadcn/helpers/ai-sdk`, set `needsApproval: true` on the tool; the next assistant turn reads `toolCall.approved` (`docs.official.md` → AI SDK Helper).
- **Destructive actions.** Keep Approve default; if you want a red Approve, use Button `variant="destructive"` rather than custom classes.
- **Tokens.** `--border`, `--muted`, `--muted-foreground`, `--primary`, `--ring` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Approval drawn as a Trace row or inside a collapsible trigger.** Symptom: nested buttons, invalid HTML, the question lost among activity. Fix: an `Item` outside `Trace`; it ends the current Trace run.
- **Chat stalls after the click.** Cause: missing `sendAutomaticallyWhen`. Fix: add it to `useChat`.
- **Prompt stays after answering.** Cause: rendering by "has approval" instead of by state. Fix: render the Item only while `part.state === "approval-requested"`; `approval-responded` is a Tool line (Running … / Denied …).
- **Alert from AI SDK Elements.** The base Confirmation is Item, not Alert; use the migration prompt in `docs.official.md`.
- **Buttons inside a surrounding form.** shadcn `Button` (Base UI) already defaults to `type="button"`, so Deny/Approve do not submit; only raw `<button>` elements need `type="button"` there.
- **`asChild` on Item or Button.** Base UI uses `render`; for a non-button render target add `nativeButton={false}` on Button (`.claude/skills/shadcn/rules/base-vs-radix.md`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/item.json http://127.0.0.1:4319/r/button.json` (item bundles `separator`). For the follow-up Tool line add `trace.json`; demo chat rows use `message.json`, `bubble.json`. No `confirmation.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`. AI SDK wiring only: `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Tokens above exist in the global CSS (`reference/theming/tokens.md`).
- [ ] No provider. `"use client"` on the component with handlers (Next.js); nothing in Vite.
- [ ] Existing customized `components/ui/item.tsx` / `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
