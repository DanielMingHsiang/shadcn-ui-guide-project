---
component: date-picker
category: Selection
primitive: none
related: [calendar, popover, input-group, field, button]
authored: true
---

# Date Picker — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · no single source file: composition of `components/ui/popover.tsx` + `components/ui/calendar.tsx` (+ `button`, `field`, `input-group`, `input`)

## 1. When to use

Use a **date picker** for a date (or range) form field that opens a calendar on demand: due dates, booking ranges, dashboard filters, date of birth. There is **no `DatePicker` component** to install: it is `Popover` › `PopoverTrigger` + `PopoverContent` › `Calendar`, written in your code (`docs.official.md` → Composition).

| Need | Use instead |
|---|---|
| Calendar always visible on the page | Calendar inline (in a Card) |
| Users know the date and type it (birthdays, document dates) | Input + parsing, with the calendar as a secondary button — `registry/examples/date-picker-input.tsx` |
| Relative phrases ("next friday") | Natural-language input with `chrono-node` — `registry/examples/date-picker-natural-language.tsx` |
| Only a time | Input `type="time"` |
| Month/year only | Two Selects |

## 2. Anatomy

```text
Popover                         Base UI Popover root; control open to close after picking
├── PopoverTrigger render={<Button variant="outline" />}   shows the formatted value or a placeholder
│   (or render={<InputGroupButton … />} inside an InputGroup next to a text input)
└── PopoverContent className="w-auto p-0" align="start"
    └── Calendar mode="single" | "range" | "multiple"
Field › FieldLabel htmlFor → trigger id ; FieldError / FieldDescription
```

- Parts and props come from the two components: `api.md` lists Button, Calendar, Field, InputGroup, Input and Popover.
- `PopoverContent` defaults: `side="bottom"`, `sideOffset={4}`, `align="center"`; date pickers use `align="start"` (or `"end"` for an icon button at the right of an input).
- Calendar guide: `reference/components/calendar/AI-GUIDE.md` (modes, disabled matchers, locale, time zone, Persian).

## 3. Patterns

**Basic single date.** `docs.official.md` → Usage and `registry/examples/date-picker-basic.tsx`. `PopoverTrigger` renders the Button through `render`; `data-empty={!date}` + `data-[empty=true]:text-muted-foreground` greys the placeholder.

**Close after selection.** Control the popover (`open` / `onOpenChange`) and call `setOpen(false)` in `onSelect` (`registry/examples/date-picker-dob.tsx`). Reusable wrapper with `value` / `onChange`, disabled days and invalid state: `snippets/date-picker-field.tsx`.

**Range.** `mode="range"`, `numberOfMonths={2}`, label built from `range.from` / `range.to` (`registry/examples/date-picker-range.tsx`). Dashboard version with preset buttons, controlled `month` and an Apply step: `snippets/range-picker-presets.tsx`.

**Date of birth.** `captionLayout="dropdown"` with `startMonth` / `endMonth` for quick year jumps (`registry/examples/date-picker-dob.tsx`). Form version with react-hook-form + zod: `snippets/date-picker-rhf.tsx`.

**Typed input + calendar button.** `InputGroup` with `InputGroupInput` and an `InputGroupAddon align="inline-end"` holding the Popover, whose trigger renders an `InputGroupButton` with `aria-label` (`registry/examples/date-picker-input.tsx`). Keep `month` state so typing a valid date moves the calendar; ArrowDown in the input opens the popover. The demo parses with `new Date(text)`, which is locale- and browser-dependent; for production parse with date-fns `parse(text, "P", new Date(), { locale })`.

**Natural language.** Same layout with `parseDate` from `chrono-node` (`registry/examples/date-picker-natural-language.tsx`).

**Date + time.** A date picker Field next to an `Input type="time"` Field in a horizontal `FieldGroup` (`registry/examples/date-picker-time.tsx`); merge them into one `Date` when saving.

**Trigger is not a Button.** `PopoverTrigger render={<InputGroupAddon />} nativeButton={false}` — the official rule (`.claude/skills/shadcn/rules/base-vs-radix.md`).

## 4. Styling & customization

- **Popup.** `className="w-auto p-0"` (plus `overflow-hidden`) on `PopoverContent` so the calendar defines the size; the Calendar turns transparent inside `PopoverContent`.
- **Trigger.** `variant="outline"`, `className="justify-start font-normal"` and a fixed width (`w-60`) or `w-full` in forms; icon with `data-icon="inline-start"`.
- **Value format.** date-fns `format(date, "PPP")` (localized long date) or `"LLL dd, y"`; pass `{ locale }` from `date-fns/locale` / `react-day-picker/locale` to match the Calendar `locale`.
- **Calendar look.** Everything from the Calendar guide applies (`--cell-size`, `buttonVariant`, modifiers).
- **Tokens.** `--popover`, `--popover-foreground` (popup), `--input`, `--ring`, `--muted-foreground` (trigger), plus Calendar tokens — `reference/theming/tokens.md`.
- **RTL.** `registry/examples/date-picker-rtl.tsx`; use the RTL Calendar and pass `dir` + `locale`.

## 5. Extending

- **One app-level wrapper.** Write `DatePicker` / `DateRangePicker` once (value in, onChange out, `placeholder`, `disabled` matcher, `invalid`) and use it in all forms — `snippets/date-picker-field.tsx`. Place it outside the ui folder (for example components/date-picker.tsx), since there is no upstream file to keep in sync.
- **Form libraries.** Map `field.value` → `selected` and `field.onChange` → `onSelect`; forward `field.onBlur` to the trigger so "touched" works (`snippets/date-picker-rhf.tsx`). zod 3: `z.date({ required_error })`; zod 4 renamed that option — match the target's zod major (`reference/VERSIONS.md`).
- **Serialization.** Send `format(date, "yyyy-MM-dd")` for date-only values instead of `toISOString()` (which converts to UTC and can shift the day).
- **Mobile.** Consider a Drawer instead of a Popover on small screens, or `Input type="date"` for the native picker.
- **Focus.** `autoFocus` on Calendar focuses the selected day (or today) when the popup opens.

## 6. Accessibility

- Label the trigger: `FieldLabel htmlFor` → `id` on the Button rendered by `PopoverTrigger`; icon-only triggers need `aria-label` (official input demo).
- Errors: `aria-invalid` on the trigger + `data-invalid` on Field + `FieldError`.
- The popover returns focus to the trigger on close (Base UI Popover); keyboard users navigate the grid with arrows (Calendar guide → Accessibility).
- Offer a typed alternative (input pattern) for dates far from today.

## 7. Pitfalls

- **Looking for a date-picker ui file or registry item.** None exists (no `date-picker.json` in the local registry). Fix: install `popover` + `calendar` (+ `field`) and compose.
- **`asChild` on `PopoverTrigger`.** Symptom: button nested in button. Fix: `render={<Button variant="outline" />}`; non-button render targets also need `nativeButton={false}`.
- **Popup does not close after picking.** Uncontrolled Popover. Fix: `open` state + `setOpen(false)` in `onSelect`.
- **Calendar opens on the current month although a date is selected.** Fix: `defaultMonth={value}` (or controlled `month`).
- **Off-by-one day after saving.** Cause: `toISOString()` / UTC parsing of `"2025-06-01"` (`new Date("2025-06-01")` is UTC midnight). Fix: `yyyy-MM-dd` strings with date-fns `format` / `parseISO`, or set Calendar `timeZone`.
- **`format` / `parseDate` import fails in the target.** Cause: `date-fns` / `chrono-node` not installed (the registry items do not list them). Fix: install them from the mirror.
- **Validation never shows "required".** Cause: no `onBlur` / touched handling on a button trigger. Fix: forward `field.onBlur` or validate on submit.
- **`react-day-picker/persian` import fails.** v10 moved it to `@daypicker/persian` (Calendar guide).

## 8. Offline integration checklist

- [ ] There is no `date-picker.json`; install the parts: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/popover.json http://127.0.0.1:4319/r/calendar.json http://127.0.0.1:4319/r/button.json http://127.0.0.1:4319/r/field.json` (add `input-group.json` and `input.json` for the input patterns). Full list: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `react-day-picker` (10.x), `date-fns`, `@base-ui/react`, `class-variance-authority`, `lucide-react`, `cn`; `chrono-node` for natural language; `react-hook-form`, `@hookform/resolvers`, `zod` for the form snippet (`reference/VERSIONS.md`).
- [ ] Tokens `--popover`, `--popover-foreground`, `--input`, `--ring`, `--primary`, `--muted` exist (`reference/theming/tokens.md`).
- [ ] No provider required. The picker uses state, so its file needs `"use client"` in Next.js; in Vite drop nothing (the directive is ignored).
- [ ] The target's existing `components/ui/popover.tsx` / `calendar.tsx` were not overwritten; diff customized files first (`reference/target-project-snippet.md`).
