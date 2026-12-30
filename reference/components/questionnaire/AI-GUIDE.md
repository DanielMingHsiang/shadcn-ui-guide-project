---
component: questionnaire
category: AI
primitive: "@shadcn/react/questionnaire"
related: [field, radio-group, checkbox, dialog, card, progress, message]
authored: true
---

# Questionnaire — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/questionnaire.tsx`

## 1. When to use

Use **Questionnaire** for a short, one-question-at-a-time flow with fixed choices (radio or checkbox), an optional freeform answer, explicit Skip, progress, keyboard shortcuts and per-step validation. Typical case: an agent asks clarifying questions before it starts work. It renders a native `<form>` (Root) with one `<fieldset>` per item (`<legend>` = Title), so answers come out of `FormData`. Behavior comes from `@shadcn/react/questionnaire`; full API tables, data attributes and keyboard map: `reference/guides/react/questionnaire.official.md`.

| Need | Use instead |
|---|---|
| A regular form with many fields visible at once | Field + FieldGroup (`reference/components/field/AI-GUIDE.md`) |
| A single radio choice inside a form | RadioGroup in a Field |
| A multi-page wizard with arbitrary inputs (dates, uploads) | Field-based steps + your own step state (Tabs or a stepper) |
| Approve / deny a single tool call | An Item with Approve/Deny in `ItemActions` (`.claude/skills/shadcn/rules/chat.md`) |
| A yes/no destructive confirmation | AlertDialog |

Key props (all in `api.md`): Root `items`, `item` / `defaultItem` / `onItemChange`, `shortcuts` (`"letters"` | `"numbers"`), `onSubmit`, `noValidate` (default `true`); Item `name` (required), `required`, `multiple`, `disabled`, `invalid`, `onStatusChange`; Choice `value`, `defaultChecked`; navigation parts take Button `size` / `variant`.

Official demos cover every feature: `registry/examples/questionnaire-multiple.tsx`, `-freeform`, `-skip`, `-shortcuts`, `-validation` (Zod), `-controlled`, `-resume`, `-conditional`, `-navigation-state`, `-progress`, `-animated`, `-card`, `-dialog` (all under `registry/examples/`). Not covered there: a Questionnaire as an AI tool call that pauses the turn until the user answers: `snippets/questionnaire-tool.tsx` (offline scripted transport, `addToolOutput` + `sendAutomaticallyWhen`).

## 4. Styling & customization

- **Layout**: Root is `flex flex-col gap-4`; `QuestionnaireActions` is a styled-only 3-column grid (Previous left; Skip, Next/Submit right). Wrap the Root in a Card or Dialog for a surface (`registry/examples/questionnaire-card.tsx`, `registry/examples/questionnaire-dialog.tsx`).
- **Choice cards** use `data-checked`, `data-invalid`, `data-disabled`, and `data-type="radio" | "checkbox"` (round vs square indicator). The native input is an invisible overlay (`absolute inset-0 opacity-0`), so the whole card is the hit target and keeps native keyboard behavior.
- **Choice text**: put a title `span` and a `QuestionnaireChoiceDescription` inside `QuestionnaireChoice`; the indicator re-aligns when a description is present.
- **Shortcut badges** appear only when Root has `shortcuts` (`group-data-[shortcut]` shows the kbd chip).
- **Item status** for custom styling: Item has `data-status` (`unanswered` / `answered` / `skipped`), `data-active`, `data-invalid`; actions get `data-visible` / `data-hidden` / `data-disabled` (`registry/examples/questionnaire-navigation-state.tsx`).
- **Progress text** defaults to "Question {current} of {total}"; pass children or a `render` function for a bar (`registry/examples/questionnaire-progress.tsx`).
- **Buttons**: `QuestionnairePrevious` / `QuestionnaireSkip` default to `variant="outline"`, Next/Submit to `"default"`; all use `buttonVariants`. Default labels are "Previous", "Skip", "Next", "Submit"; pass children to rename.
- **Tokens**: `--primary`, `--primary-foreground`, `--input`, `--ring`, `--muted`, `--destructive`, `--background` (`reference/theming/tokens.md`).

## 7. Pitfalls

- **Skip button never shows.** Cause: the item is `required` (Skip only applies to optional items). Fix: drop `required` or remove `QuestionnaireSkip`.
- **Users do not know a step is required.** Cause: `required` adds no visible text. Fix: say "(Required)" in the Title or Description.
- **Nested `<form>` warning / outer form submits.** Cause: Questionnaire inside another form (Root always renders a form). Fix: render it outside, or let the outer flow read its `onSubmit`.
- **Skipped answer vs. missing answer.** Both are absent from `FormData`. Fix: track `onStatusChange` on the Item when the difference matters.
- **External (Zod) errors not shown.** Fix: set `invalid` on the Item, render the message as `QuestionnaireError` children, and move the controlled `item` to the first invalid one (`registry/examples/questionnaire-validation.tsx`).
- **Freeform input without a name for screen readers.** A placeholder is not a label. Fix: `aria-label` or a visible Label with `htmlFor` on `QuestionnaireInput`.
- **Custom Title element loses the fieldset name.** Fix: when Title uses `render`, give it an `id` and pass it via `aria-labelledby` on the Item (pattern in `registry/examples/questionnaire-dialog.tsx`).
- **Treating Dialog close as Skip.** Closing cancels the whole flow; Skip records an intentional unanswered item. Keep them separate.
- **Radix-era composition.** Use `render={<Button />}` on navigation parts if you need a different element; never `asChild` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **AI tool flow never resumes.** Cause: no `sendAutomaticallyWhen` on `useChat`. Fix: `sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls` (see `snippets/questionnaire-tool.tsx`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/questionnaire.json` (brings `button`). Manual fallback: [deps.md](deps.md).
- [ ] npm packages from the mirror: `@shadcn/react`, `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`. Validation demo adds `zod`; the AI tool snippet adds `ai`, `@ai-sdk/react`, `@shadcn/helpers`.
- [ ] Tokens listed in Styling exist in global CSS (`reference/theming/tokens.md`).
- [ ] The ui file starts with `"use client"`; a Server Component page can render it directly. In Vite, ignore the directive.
- [ ] No provider required.
- [ ] The target's existing `components/ui/questionnaire.tsx` / `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
