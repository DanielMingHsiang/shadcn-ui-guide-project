---
component: command
category: Selection
primitive: none
related: [combobox, dialog, popover, dropdown-menu, kbd]
authored: true
---

# Command — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/command.tsx`

## 1. When to use

Use **Command** (built on `cmdk` 1.1.1, not Base UI) for a type-to-filter list of **actions or destinations**: a ⌘K command palette, a quick switcher, a searchable action list in a popover. Items run `onSelect`; there is no form value, `name` or validation.

| Need | Use instead |
|---|---|
| Choose a value in a form (searchable) | Combobox |
| Choose from a short fixed list | Select |
| Small menu of actions on a button, no search | DropdownMenu |
| Right-click actions | ContextMenu |

See `reference/guides/choosing-components.guide.md`.

## 2. Anatomy

```text
Command                    cmdk root (div): filtering, sorting, keyboard nav; props: shouldFilter, filter, loop, value
├── CommandInput           search input in an InputGroup with a search icon
└── CommandList            scroll container (max-h-72)
    ├── CommandEmpty       shown when nothing matches
    ├── CommandGroup       heading="…"
    │   └── CommandItem    onSelect, value, keywords, disabled; trailing check icon built in
    │       └── CommandShortcut  right-aligned hint text (hides the check icon)
    └── CommandSeparator

CommandDialog              Base UI Dialog wrapper (sr-only title/description); does NOT render <Command>
└── Command › CommandInput + CommandList …
```

- Exports (`api.md`): `Command`, `CommandDialog`, `CommandInput`, `CommandList`, `CommandEmpty`, `CommandGroup`, `CommandItem`, `CommandShortcut`, `CommandSeparator`.
- `CommandDialog` props: `title` (default "Command Palette"), `description`, `showCloseButton` (default false), `className` (on `DialogContent`), plus the Base UI Dialog root props (`open`, `onOpenChange`, `defaultOpen`, `modal`, …).

## 3. Patterns

**Inline.** `Command` with a border as a searchable panel (`registry/examples/command-demo.tsx`).

**Palette in a dialog.** `CommandDialog` + an inner `Command` (`registry/examples/command-basic.tsx`, `command-shortcuts.tsx`, `command-groups.tsx`, `command-scrollable.tsx`). Control `open` and bind a global shortcut in `useEffect`; run the action in `onSelect` and close. Snippet: `snippets/command-palette.tsx`.

```tsx
<CommandDialog open={open} onOpenChange={setOpen}>
  <Command>
    <CommandInput placeholder="Type a command or search…" />
    <CommandList>…</CommandList>
  </Command>
</CommandDialog>
```

> The unreferenced `registry/examples/command-dialog.tsx` puts `CommandInput` directly inside `CommandDialog`. With the installed `CommandDialog` (no `Command` inside) the cmdk parts then have no root and throw; follow the documented demos and wrap in `Command`.

**In a popover.** `Popover` › `PopoverContent className="p-0"` › `Command` for toolbar pickers that apply immediately; mark chosen items with `data-checked` to show the built-in check. Snippet: `snippets/command-in-popover.tsx`. For a form value, use Combobox instead.

**Own search / server results.** `shouldFilter={false}` on `Command`, control the query with `value` + `onValueChange` on `CommandInput`, render only the matching items. Snippet: `snippets/server-search-command.tsx`.

**Better matching.** `keywords` on `CommandItem` adds search terms (aliases, translations); `value` sets a stable identity when the visible text is not unique; `filter` on `Command` replaces the scoring function `(value, search, keywords) => number` (0 hides).

**Navigation.** In `onSelect` call `router.push()` (`next/navigation`) or `navigate()` (react-router in Vite), then close the dialog.

## 4. Styling & customization

- **Root.** `Command` is `bg-popover`, `rounded-xl!`, `p-1`, `size-full`; add `className="rounded-lg border"` for inline use, a width (`max-w-sm`), or a height.
- **List height.** `CommandList` is `max-h-72`; override with `className="max-h-96"`.
- **Item states.** cmdk sets `data-selected` (highlighted item) and `data-disabled` on items as the strings `"true"` / `"false"`. The shipped `data-selected:` / `data-disabled:` utilities match only `"true"`: `shadcn/tailwind.css` (imported by `app/globals.css`) defines them as custom variants. Verified in the browser: only the highlighted item gets `bg-muted`. Keep using `data-selected:` in your own classes.
- **Checked items.** `data-checked={true}` on `CommandItem` reveals its trailing `CheckIcon` (`group-data-[checked=true]/command-item:opacity-100`); a `CommandShortcut` in the item hides the check.
- **Group headings.** Styled through `**:[[cmdk-group-heading]]:…` on `CommandGroup`; restyle with the same selector in `className`.
- **Dialog placement.** `CommandDialog` positions the dialog at `top-1/3`; pass `className` to change width (`sm:max-w-lg`) or position.
- **Slots.** `command`, `command-input-wrapper`, `command-input`, `command-list`, `command-empty`, `command-group`, `command-item`, `command-shortcut`, `command-separator`.
- **Tokens.** `--popover`, `--popover-foreground`, `--muted`, `--foreground`, `--muted-foreground`, `--border`, `--input` (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/command.tsx`; `registry/examples/command-rtl.tsx` passes `dir` to `Command`.

## 5. Extending

- **One palette per app.** Mount the palette once near the root layout and expose `open` through context or a store so any button can open it; keep actions as data (snippet `snippets/command-palette.tsx`).
- **Async.** Combine `shouldFilter={false}` with your own debounced fetch; show a loading row with `CommandEmpty` or a `forceMount` item.
- **Pages / nested menus.** Keep a `page` state; render a different set of groups per page and pop it on Backspace when the input is empty.
- **Do not edit cmdk.** Customize via the shadcn file only; the official migration skill leaves cmdk wrappers untouched (`reference/official-skills/migrate-radix-to-base/SKILL.md`).

## 6. Accessibility

- cmdk renders `role="listbox"` on the list and `role="option"` with `aria-selected` / `aria-disabled` on items; the input is the combobox. Arrow keys move, Enter triggers `onSelect`; `loop` on `Command` wraps around; `vimBindings` (default true) adds Ctrl+N/J/P/K.
- `CommandDialog` always renders a `DialogTitle` and `DialogDescription` (sr-only) — set `title` / `description` to describe your palette.
- Keep visible text in items next to icons; shortcuts are hints, not names.

## 7. Pitfalls

- **Crash "Cannot read properties of undefined (reading 'subscribe')" when the palette opens.** Cause: cmdk parts rendered without a `Command` root (verified: `Command.Input` alone throws this); the installed `CommandDialog` renders its children straight into `DialogContent`. Fix: add `<Command>` inside `CommandDialog`.
- **Using cmdk's own `Command.Dialog`.** It is built on a Radix dialog package that cmdk depends on. Fix: always use shadcn `CommandDialog` (Base UI Dialog).
- **Command used as a form combobox.** No value/name/validation and no Base UI field semantics. Fix: Combobox.
- **Items with identical text behave as one.** Cause: cmdk infers `value` from text. Fix: unique `value` per item; put the text into `keywords` if the value is an id.
- **Searching for the label finds nothing.** Cause: `value` set to an id, which is what cmdk filters on. Fix: add the label to `keywords` (`snippets/command-palette.tsx`).
- **Server results get re-filtered or re-sorted.** Fix: `shouldFilter={false}`.
- **`asChild` on the trigger that opens the palette.** Base UI triggers use `render`; `CommandDialog` has no trigger part, so open it from your own Button via `open` state.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/command.json` (brings `dialog`, `button`, `input-group`, `input`, `textarea`). Add `popover.json` / `kbd.json` if you use them. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `cmdk`, `@base-ui/react`, `class-variance-authority`, `lucide-react`, `cn`.
- [ ] Tokens `--popover`, `--popover-foreground`, `--muted`, `--muted-foreground`, `--border`, `--input` exist (`reference/theming/tokens.md`).
- [ ] No provider required (`"use client"` file; Vite: no change).
- [ ] Global CSS imports `shadcn/tailwind.css` (both starters do); without it the `data-selected:` / `data-open:` style variants used by the ui files do not exist.
- [ ] The target's existing `components/ui/command.tsx` / `dialog.tsx` were not overwritten; diff customized files first (`reference/target-project-snippet.md`).
