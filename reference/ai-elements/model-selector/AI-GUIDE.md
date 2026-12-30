---
component: ai-elements/model-selector
category: AI Elements
primitive: "@base-ui/react/menu"
related: [dropdown-menu, input-group, select, combobox]
authored: true
---

# Model Selector (AI Elements) — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source: no single file; a composition of `components/ui/dropdown-menu.tsx` and `components/ui/input-group.tsx` (see deps.md)

AI Elements are **patterns, not components**: there is no `ModelSelector` export. Upstream previews use the `base-rhea` style; this repo renders them with `base-nova`.

## 1. When to use

Use **Model Selector** for picking which model the agent runs and how hard it thinks: **two** DropdownMenus with a `DropdownMenuRadioGroup` each (model, effort), whose triggers are `InputGroupButton`s in the Prompt Input's `block-end` addon. The selected ids travel with each message as `body.model` / `body.effort`. Official demo: `registry/examples/model-selector-demo.tsx`; the same menus inside the full field: `registry/examples/prompt-input-demo.tsx`. Official rule: `.claude/skills/shadcn/rules/chat.md` ("A model picker is a DropdownMenu with a DropdownMenuRadioGroup…").

```text
InputGroupAddon align="block-end"
├── DropdownMenu
│   ├── DropdownMenuTrigger render={<InputGroupButton size="sm" variant="outline" className="ml-auto" />}  name + ChevronDownIcon
│   └── DropdownMenuContent align="start"
│       └── DropdownMenuRadioGroup value={model} onValueChange={setModel}
│           └── DropdownMenuGroup › DropdownMenuLabel (provider) + DropdownMenuRadioItem value closeOnClick …
├── DropdownMenu (effort: low / medium / high)
└── InputGroupButton type="submit"
```

| Need | Use instead |
|---|---|
| Dozens of models with search | Combobox (or the Command-based dialog the AI SDK Elements version used) |
| A model setting inside a settings form | Select in a Field |
| Toggle a single capability (web search, deep research) | DropdownMenuCheckboxItem or a toggle Button in the addon |
| Choosing where the request goes (backend) | The route handler maps ids to models; the menu only sends ids |

Sending and the server side (from `docs.official.md` → AI SDK): `sendMessage({ text }, { body: { model, effort } })`; the route reads `model` / `effort` next to `messages`, maps the id to a provider model, and passes effort through `providerOptions` (each provider reads only its own key). Full route code is in `docs.official.md`; the client-side transport swap is in `reference/ai-elements/chat/AI-GUIDE.md`. Offline demos need no endpoint and no API key.

## 4. Styling & customization

- **Trigger**: `InputGroupButton size="sm"` (+ `variant="outline"` in the prompt-input demo); text then `ChevronDownIcon` (no icon size classes). `ml-auto` goes on the **first** menu trigger so both menus hug the send button.
- **Secondary label** in the trigger: `<span className="text-muted-foreground">Effort</span>` before the value (prompt-input demo).
- **Content width**: `className="w-48"` (models) / `"w-36"` (effort) on `DropdownMenuContent`; `align="start"`. Popup colors from `--popover` / `--popover-foreground`, highlight from `--accent` (`reference/theming/tokens.md`).
- **Grouping by provider**: one `DropdownMenuGroup` + `DropdownMenuLabel` per provider, `DropdownMenuSeparator` between groups, all inside the single RadioGroup (so one value spans providers).
- **Logos**: put a small `img` or icon component before the item text; menus size svgs automatically.

## 7. Pitfalls

- **Menu stays open after picking.** Cause: Base UI `Menu.RadioItem` has `closeOnClick` default `false` (verified in `@base-ui/react/menu/radio-item`). Fix: `closeOnClick` on every `DropdownMenuRadioItem`.
- **"MenuGroupContext is missing" error.** Cause: `DropdownMenuLabel` (Base UI `Menu.GroupLabel`) rendered directly in `DropdownMenuContent`; it must sit inside a Group or RadioGroup. Fix: wrap label + items in `DropdownMenuGroup` (`.claude/skills/shadcn/rules/composition.md`).
- **Radix-era `asChild` on the trigger.** Symptom: button inside button. Fix: `render={<InputGroupButton size="sm" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Radix `onValueChange` typing habits.** Base UI passes `(value, eventDetails)`; `onValueChange={setModel}` works because extra args are ignored, but type the state as the id union, not `any`.
- **Selected model not sent.** Cause: only stored in state. Fix: pass it in `body` on every `sendMessage` (or via `prepareSendMessagesRequest` on `DefaultChatTransport`).
- **Trusting the client id on the server.** Fix: look the id up in a server-side map and fall back to a default (`models[model] ?? models["gpt-5"]` in the official route).
- **Trigger with no accessible current value.** Fix: ``aria-label={`Model: ${name}`}`` on the trigger (prompt-input demo).

## 8. Offline integration checklist

- [ ] Install the ui items (all exist in `public/r/`): `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/dropdown-menu.json http://127.0.0.1:4319/r/input-group.json` (pulls `button`, `input`, `textarea`; exact command in [deps.md](deps.md)).
- [ ] npm packages from the mirror: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react`; the real route also needs `ai` and provider packages (the official example uses `@ai-sdk/openai` and `@ai-sdk/anthropic`, not installed in this repo).
- [ ] Tokens `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--input` exist (`reference/theming/tokens.md`).
- [ ] Client component (`"use client"`; nothing in Vite). The `app/api/chat/route.ts` handler is Next.js-only; in Vite use a separate server endpoint. No provider.
- [ ] Existing `components/ui/dropdown-menu.tsx` / `input-group.tsx` in the target were not overwritten; diff first (`reference/target-project-snippet.md`).
