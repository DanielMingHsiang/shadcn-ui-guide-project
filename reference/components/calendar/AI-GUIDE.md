---
component: calendar
category: Selection
primitive: none
related: [date-picker, popover, card, input]
authored: true
---

# Calendar — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/calendar.tsx`

## 1. When to use

Use **Calendar** for an always-visible month grid: booking pages, availability pickers, dashboards with a date filter in a sidebar or card, the inside of a date picker. It is the shadcn styling of **React DayPicker** — `react-day-picker` 10.0.3 here. Its README calls `react-day-picker` the legacy package name with the same API as `@daypicker/react` in v10.

| Need | Use instead |
|---|---|
| A date field that opens a calendar on demand | DatePicker (Popover + Calendar) |
| Typed date entry (birthdays, known dates) | Input (`type="date"`, or text + parsing) — see `registry/examples/date-picker-input.tsx` |
| Time of day | Input `type="time"` next to the calendar (`registry/examples/calendar-time.tsx`) |
| Month/year only | Select or NativeSelect pair |

## 2. Anatomy

```text
Calendar                     DayPicker with shadcn classNames/components; extra prop buttonVariant (nav buttons)
├── Root (div data-slot="calendar")
├── Nav: button_previous / button_next   Button styles (buttonVariant, default "ghost")
└── Month × numberOfMonths
    ├── MonthCaption (label | dropdowns)
    └── MonthGrid: Weekdays + Weeks › Day › DayButton (= CalendarDayButton)
CalendarDayButton            exported; reuse it inside a custom components.DayButton
```

- Exports (`api.md`): `Calendar`, `CalendarDayButton`.
- Defaults set by the shadcn file: `showOutsideDays={true}`, `captionLayout="label"`, `buttonVariant="ghost"`, a `formatMonthDropdown` formatter using `locale?.code`, and custom `Root`, `Chevron`, `DayButton`, `WeekNumber` components.
- All DayPicker props pass through (`api.md` lists them with the DOM props: `mode`, `onSelect`, `disabled`, `modifiers`, `numberOfMonths`, `timeZone`, …). Types: `node_modules/react-day-picker/dist/esm/types/props.d.ts`.

## 3. Patterns

**Single date (controlled).** `mode="single"`, `selected` + `onSelect` with `Date | undefined` state (`registry/examples/calendar-demo.tsx`). Add the DayPicker `required` prop to forbid deselecting; the type then becomes `Date`.

**Range.** `mode="range"` with `DateRange | undefined` (`{ from, to? }`, type from `react-day-picker`), usually `numberOfMonths={2}` (`registry/examples/calendar-range.tsx`). Booking rules: `disabled` matchers, `excludeDisabled` (a range containing a disabled day restarts), `min` / `max` (range length in days), `resetOnSelect`. Snippet: `snippets/booking-range-calendar.tsx`.

**Multiple.** `mode="multiple"` with `Date[]`; `min` / `max` limit the count (`registry/examples/calendar-multiple.tsx`).

**Disabled and custom days.** `disabled` accepts a `Matcher` or array: a `Date`, `Date[]`, `{ before }`, `{ after }`, `{ from, to }`, `{ dayOfWeek: [0, 6] }`, a function, or `true`. `modifiers` + `modifiersClassNames` tag days for styling (`registry/examples/calendar-booked-dates.tsx`).

**Month/year dropdowns.** `captionLayout="dropdown"` (also `"dropdown-months"`, `"dropdown-years"`), `registry/examples/calendar-caption.tsx`. Without explicit `startMonth` / `endMonth` the range is 100 years back to the end of the current year (DayPicker doc comment); set both for birthdays or future bookings.

**Controlled month.** `month` + `onMonthChange` to jump the view (presets "Today", "In a week"): `registry/examples/calendar-presets.tsx`. Use `defaultMonth={selected}` so a preselected date is visible on first render.

**Localization and time zone.** `locale` from `react-day-picker/locale` (date-fns locales with translated DayPicker labels), `weekStartsOn`, and `timeZone` detected in `useEffect` to avoid hydration mismatches (`docs.official.md` → Selected Date (With TimeZone)). Snippet: `snippets/localized-calendar.tsx`. If selecting the 20th highlights the 19th, set `timeZone`.

**Persian (Jalali) calendar — v10.** The official docs say to import `DayPicker` from `react-day-picker/persian`; that subpath does not exist in v10 (the package only exports `.`, `./locale` and style files). The installed add-on is `@daypicker/persian` 10.0.3: in your calendar file use `import { DayPicker } from "@daypicker/persian"` and keep `getDefaultClassNames` / `DayButton` from `react-day-picker`, exactly as `registry/examples/calendar-hijri.tsx` does. Its defaults: `faIR` Jalali locale, `dir="rtl"`, Eastern Arabic-Indic numerals (`numerals="arabext"`); it also exports an `enUS` Jalali locale. Other calendars (Hijri, Buddhist, Ethiopic, Hebrew) are separate `@daypicker/*` add-ons that are not installed in this reference.

**Week numbers.** `showWeekNumber` (`registry/examples/calendar-week-numbers.tsx`); the shadcn file adjusts the row's rounded corners for it.

**In a card / popover.** The calendar background becomes transparent inside `CardContent` and `PopoverContent` (`in-data-[slot=card-content]:bg-transparent`); official demos wrap it in `Card` with `className="p-0"` on `CardContent`.

## 4. Styling & customization

- **Cell size and radius.** CSS variables on the root: `--cell-size` (default `--spacing(7)`) and `--cell-radius` (default `var(--radius-md)`). Responsive: `className="[--cell-size:--spacing(11)] md:[--cell-size:--spacing(12)]"` (`registry/examples/calendar-custom-days.tsx`).
- **Frame.** `className="rounded-lg border"` (official basic demo); `p-2` and `bg-background` come from the file.
- **Nav buttons.** `buttonVariant="outline"` (any Button variant) restyles previous/next.
- **Selected and range colors.** `CalendarDayButton` sets `data-selected-single`, `data-range-start`, `data-range-end`, `data-range-middle` and styles them with `--primary` / `--muted`; target those attributes in `className` of a custom DayButton.
- **Per-day styling.** `modifiers` + `modifiersClassNames` (`booked: "[&>button]:line-through"`).
- **`classNames` override replaces the key.** The shadcn file spreads your `classNames` last, so `classNames={{ day: "…" }}` drops the shadcn and rdp default classes for `day`. Copy the original string from `components/ui/calendar.tsx` and append to it.
- **Tokens.** `--background`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--ring`, `--popover` (dropdown) — `reference/theming/tokens.md`.
- **RTL.** `dir="rtl"` + a `locale` (official: `arSA` from `react-day-picker/locale`); the chevrons rotate under `rtl:`. The installed file uses physical corner classes (`rounded-l-…`); the RTL set `components/ui-rtl/calendar.tsx` uses logical ones (`registry/examples/calendar-rtl.tsx`).

## 5. Extending

- **Custom day content.** Override `components.DayButton`, render `CalendarDayButton` inside it and add a `<span>` (auto-styled small text). Because your `components` replace the shadcn `DayButton` (which forwards `locale`), pass `locale` yourself. Snippet: `snippets/price-calendar.tsx`; official `registry/examples/calendar-custom-days.tsx`.
- **Formatters.** `formatters={{ formatMonthDropdown: (d) => d.toLocaleString("default", { month: "long" }) }}` replaces the shadcn short-month formatter; other formatters (`formatCaption`, `formatWeekdayName`, …) are DayPicker's.
- **Footer.** DayPicker `footer` renders below the grid as a polite live region; good for "Selected: …".
- **Calendar systems.** For Persian, edit the calendar file (or copy it to a new file such as calendar-persian.tsx) with the `@daypicker/persian` import above, so the Gregorian calendar stays available.
- **Edit the ui file** for global defaults (`weekStartsOn`, `showOutsideDays`, cell size); keep a note at the top of the file.

## 6. Accessibility

- DayPicker renders a grid with keyboard navigation (arrows; PageUp/PageDown change month, with Shift the year); the caption and `footer` are `role="status"` live regions; `CalendarDayButton` moves focus to the focused day (`modifiers.focused`) and shows a ring.
- Give the calendar a name when it stands alone: DayPicker `aria-label` / `aria-labelledby`, and `role="dialog"` or `"application"` when appropriate (props in `types/props.d.ts`).
- `autoFocus` focuses the selected day (or today) on mount — useful inside a popover.
- Do not convey booked/unavailable days only by color; add `disabled` and a textual hint (footer or legend).

## 7. Pitfalls

- **Import `react-day-picker/persian` fails.** v9 path. Fix: `@daypicker/persian` (Patterns → Persian).
- **Off-by-one day.** Cause: server/client or UTC vs local time zone. Fix: `timeZone` set on the client; store dates as `yyyy-MM-dd` strings or with explicit zones; consider `noonSafe` (experimental).
- **Hydration mismatch.** `new Date()` during render differs between server and client. Fix: compute "today" in `useEffect`, or render the calendar client-only.
- **Custom `DayButton` loses localized `data-day` / formatting.** Fix: pass `locale` to `CalendarDayButton` (Extending).
- **Styles vanish after passing `classNames`.** Key replaced, see Styling.
- **Dropdown shows 100 years or ends this year.** Fix: `startMonth` / `endMonth`.
- **Calendar from an older shadcn copy.** Missing `locale` support; the official changelog in `docs.official.md` lists the diff. Prefer re-adding from the local registry and diffing.
- **date-fns `format` import missing in the target.** `date-fns` is a dependency of `react-day-picker`, but demos import it directly; install it explicitly (`npm install date-fns`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/calendar.json` (includes `button`). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `react-day-picker` (10.x), `date-fns`, `@base-ui/react`, `class-variance-authority`, `lucide-react`, `cn`; `@daypicker/persian` only for the Jalali calendar. The registry item lists neither `date-fns` nor `@daypicker/persian`; add them yourself when used.
- [ ] Do not import `react-day-picker/style.css`; the shadcn classes replace it.
- [ ] Tokens `--background`, `--primary`, `--primary-foreground`, `--muted`, `--muted-foreground`, `--ring` exist (`reference/theming/tokens.md`).
- [ ] No provider required (`"use client"` file; Vite: no change).
- [ ] The target's existing `components/ui/calendar.tsx` was not overwritten; diff a customized one first (`reference/target-project-snippet.md`).
