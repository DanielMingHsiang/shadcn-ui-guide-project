---
component: ai-elements/prompt-input
category: AI Elements
primitive: none
related: [input-group, attachment, dropdown-menu, textarea, button, kbd]
authored: true
---

# Prompt Input (AI Elements) — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: no single file; a composition of `components/ui/input-group.tsx`, `components/ui/attachment.tsx`, `components/ui/dropdown-menu.tsx` (+ `button`, `input`, `textarea`; see deps.md)

AI Elements are **patterns, not components**: copy the composition. Upstream previews use the `base-rhea` style; this repo renders them with `base-nova`.

## 1. When to use

Use the **Prompt Input** pattern for the field where the person messages the agent: an InputGroup with a growing textarea, an attach button (hidden file input), attachment chips above the text, optional model/effort menus, and a round send button. Enter sends, Shift+Enter adds a line. Official demo: `registry/examples/prompt-input-demo.tsx`. Official rule: `.claude/skills/shadcn/rules/chat.md` ("A prompt is an InputGroup: a textarea, an attachment chip, and a submit button").

| Need | Use instead |
|---|---|
| A single-line search/command box | InputGroup with `InputGroupInput`, or Command |
| A normal multi-line form field with label + error | Field + Textarea (`reference/components/field/AI-GUIDE.md`) |
| Picking the model / reasoning effort | AI Elements Model Selector inside this field (`reference/ai-elements/model-selector/AI-GUIDE.md`) |
| One-click starter prompts above the field | AI Elements Suggestion (`reference/ai-elements/suggestion/AI-GUIDE.md`) |
| The whole chat (thread + field) | AI Elements Chat (`reference/ai-elements/chat/AI-GUIDE.md`) |

## 2. Anatomy

```text
form (ref, onSubmit)                         owns submit; Enter → form.requestSubmit()
├── input type="file" multiple sr-only tabIndex={-1}   hidden picker, OUTSIDE InputGroup
└── InputGroup                               role="group"; becomes flex-col with block addons
    ├── InputGroupAddon align="block-start" className="flex-wrap"   only when files exist
    │   └── Attachment size="sm" › AttachmentMedia · AttachmentContent › AttachmentTitle · AttachmentActions › AttachmentAction (remove)
    ├── InputGroupTextarea className="p-3"   data-slot="input-group-control"; field-sizing-content (auto-grow)
    └── InputGroupAddon align="block-end"
        ├── InputGroupButton variant="outline" size="icon-sm" rounded-full   attach
        ├── DropdownMenu (model)  trigger render={<InputGroupButton size="sm" variant="outline" className="ml-auto" />}
        ├── DropdownMenu (effort)
        └── InputGroupButton type="submit" variant="default" size="icon-sm" rounded-full   send
```

Verified in `components/ui/input-group.tsx`: `InputGroupButton` defaults to `type="button"`, `variant="ghost"`, `size="xs"` (sizes `xs`, `sm`, `icon-xs`, `icon-sm`); addon `align` is `inline-start` (default), `inline-end`, `block-start`, `block-end`.

## 3. Patterns

**Controlled text + submit.** Keep `text` in state, `canSend = text.trim().length > 0 && !busy`, disable the send button with it, clear text and files after submit. Snippet: `snippets/prompt-input.tsx` (domain wrapper `PromptInput` with `status`, `onSubmit({ text, files })`, `onStop`).

**Enter to send.**

```tsx
onKeyDown={(event) => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault()
    formRef.current?.requestSubmit()
  }
}}
```

Add `!event.nativeEvent.isComposing` so IME users (Chinese/Japanese input) can confirm a candidate with Enter without sending.

**Attachments.** The attach button calls `inputRef.current?.click()`; `onChange` appends the files and resets `event.target.value = ""` so the same file can be picked again; each chip has a remove action with ``aria-label={`Remove ${name}`}``. The official demo stores only names; to send files keep the `File` objects.

**AI SDK.** `sendMessage({ text, files })` where `files` is a `FileList` (or `FileUIPart[]`). From a `File[]` state build a FileList with `DataTransfer` (as in `snippets/prompt-input.tsx`). The route streams the reply with `result.toUIMessageStreamResponse()`. Offline demos use the scripted transport from `@shadcn/helpers/ai-sdk`, so no endpoint or API key is needed; switching to a real endpoint changes only the `useChat` transport (`reference/ai-elements/chat/AI-GUIDE.md` → Swapping in a real endpoint).

**Stop while streaming.** When `status` is `"submitted"` or `"streaming"`, render a Stop button (`onClick={() => stop()}`) in place of Send (`snippets/prompt-input.tsx`).

**Model and effort.** Put the two DropdownMenus between attach and send and move `ml-auto` from the send button to the first menu trigger (official demo).

## 4. Styling & customization

- **Look of the field** comes from InputGroup (`rounded-lg border border-input`, `dark:bg-input/30`, focus ring when the control is focus-visible). Do not style the textarea border; it is reset to `border-0` inside the group.
- **Padding/height**: `className="p-3"` on the textarea; cap growth with `max-h-48 overflow-y-auto`; set a floor with `min-h-14` / `min-h-16`.
- **Invalid state**: `aria-invalid` on the textarea makes the whole group show the destructive border/ring. Counter + hint as `InputGroupText`: `snippets/prompt-input-limit.tsx`.
- **Round buttons**: `rounded-full` on `InputGroupButton` (official). Icons go in without size classes (`.claude/skills/shadcn/rules/icons.md`).
- **Chips**: `Attachment size="sm"`; `state` (`idle`, `uploading`, `processing`, `error`, `done`) drives the visuals (dashed border for `idle`, shimmer title while uploading/processing, destructive tint on `error`). Image chips: `AttachmentMedia variant="image"` with an `img`. See `snippets/prompt-input-dropzone.tsx`.
- **Disabled**: a disabled control inside the group dims the whole group (`has-disabled:opacity-50`), so prefer disabling only the send button while busy, not the textarea.
- **Tokens**: `--input`, `--ring`, `--destructive`, `--muted-foreground`, plus Attachment's `--card` / `--muted` (`reference/theming/tokens.md`).

## 5. Extending

- **Domain wrapper.** `PromptInput` in `snippets/prompt-input.tsx` hides the form/file plumbing behind `status` / `onSubmit` / `onStop`; reuse it on every chat screen. Keep `components/ui/input-group.tsx` upstream-identical.
- **Drag-and-drop and paste.** Handle `onDrop` on the form and `onPaste` on the textarea (`clipboardData.files`), show upload progress through Attachment `state`, revoke object URLs on remove. Snippet: `snippets/prompt-input-dropzone.tsx`.
- **Slash commands / mentions.** Open a Popover or Combobox anchored to the group from `onKeyDown` when `/` or `@` is typed; keep the textarea as the focused control.
- **Edit mode.** A `block-start` addon with "Editing a message" + cancel (`reference/ai-elements/message/snippets/edit-user-turn.tsx`).
- **Migrating from AI SDK Elements `prompt-input.tsx`**: use the prompt in `docs.official.md` (keep the form/provider/attachment state; re-skin textarea, action-menu trigger, submit, header chips).

## 6. Accessibility

- The textarea needs an accessible name (`aria-label="Message"` or a visible Label); a placeholder is not a label.
- Icon-only buttons: `aria-label` ("Attach files", "Send", "Stop"); each remove chip names its file.
- The hidden file input is `sr-only` + `tabIndex={-1}`; the visible attach button is the keyboard entry point.
- Menu triggers announce the current choice (``aria-label={`Model: ${name}`}`` in the demo).
- Keep focus in the textarea after sending (do not remount the form).

## 7. Pitfalls

- **Send button does nothing.** Cause: `InputGroupButton` defaults to `type="button"` (and Base UI `Button` also renders a plain button), so a send button without `type="submit"` never submits the form. Fix: `type="submit"` on send only; leave attach/menu buttons as they are.
- **Clicking the addon focuses the file input or nothing.** Cause: `InputGroupAddon` focuses the first `<input>` in the group on click, not the textarea. Fix: keep the hidden file input outside the InputGroup (as the demo does).
- **Enter inserts a newline instead of sending**, or sends during IME composition. Fix: the `onKeyDown` handler above, with the `isComposing` guard.
- **Same file cannot be re-attached.** Fix: reset `event.target.value = ""` after reading files.
- **Files never reach the model.** Cause: storing only names (as the visual demo does). Fix: keep `File`s and pass a `FileList` to `sendMessage`.
- **Model menu stays open after picking.** Cause: Base UI `RadioItem` has `closeOnClick` default `false`. Fix: add `closeOnClick` to each `DropdownMenuRadioItem`.
- **Radix-era trigger.** `<DropdownMenuTrigger asChild><Button/></DropdownMenuTrigger>` nests buttons. Fix: `render={<InputGroupButton … />}`; non-button render targets need `nativeButton={false}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **`DropdownMenuLabel` outside a group.** Fix: wrap label + items in `DropdownMenuGroup` (`.claude/skills/shadcn/rules/composition.md`).

## 8. Offline integration checklist

- [ ] Install the ui items (all exist in `public/r/`): `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/input-group.json http://127.0.0.1:4319/r/attachment.json http://127.0.0.1:4319/r/dropdown-menu.json` (pulls `button`, `input`, `textarea`; exact command in [deps.md](deps.md)). Add `kbd.json` for the key hint.
- [ ] npm packages from the mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; AI wiring: `ai`, `@ai-sdk/react`, and `@shadcn/helpers` for the offline mock (no API key needed).
- [ ] Tokens listed in Styling exist (`reference/theming/tokens.md`); `shadcn/tailwind.css` imported (Attachment title `shimmer`).
- [ ] The component file starts with `"use client"` (state + handlers). Vite: ignore the directive.
- [ ] No provider required (tooltips on buttons benefit from a root `TooltipProvider`).
- [ ] Existing `components/ui/input-group.tsx` / `attachment.tsx` / `dropdown-menu.tsx` in the target were not overwritten; diff first (`reference/target-project-snippet.md`).
