# Radix habits to avoid (Base UI) — authored guide

> Non-official. This repo is **Base UI only**. Most shadcn/ui code in training data is Radix-era; this table maps the habit you are about to type (X) to what this codebase expects (Y). Every row cites the official source it comes from. When a row and the source disagree, the source wins.
>
> Sources: `.claude/skills/shadcn/rules/base-vs-radix.md` (official shadcn skill) · `reference/official-skills/migrate-radix-to-base/consumer-props.md` and `universal-patterns.md` (official migration skill, verified against `@base-ui/react` types) · installed `components/ui/*.tsx`.

## Composition

| Radix habit (X) | Base UI (Y) | Source |
|---|---|---|
| `<DialogTrigger asChild><Button /></DialogTrigger>` | `<DialogTrigger render={<Button />}>Open</DialogTrigger>`. The same applies to every trigger/close/link part: Sheet, AlertDialog, DropdownMenu, Popover, Tooltip, Collapsible, NavigationMenuLink, BreadcrumbLink, SidebarMenuButton, Badge, Item | base-vs-radix.md → Composition |
| `<Button asChild><a href="/x">…</a></Button>` | `<Button render={<a href="/x" />} nativeButton={false}>…</Button>`: add `nativeButton={false}` whenever `render` is not a `<button>` | base-vs-radix.md → Button / trigger as non-button element |
| `import { Slot } from "@radix-ui/react-slot"` for your own polymorphic component | `useRender` + `mergeProps` from `@base-ui/react` | universal-patterns.md → Radix utility table |
| `import * as X from "@radix-ui/react-…"` | Import the shadcn wrapper from `@/components/ui/<x>`, or the primitive from `@base-ui/react/<x>` | universal-patterns.md → Imports |
| `<VisuallyHidden>` | `className="sr-only"` | universal-patterns.md |

## Props at call sites

| Radix habit (X) | Base UI (Y) | Source |
|---|---|---|
| Accordion `type="single" collapsible` / `type="multiple"` | Remove `type`/`collapsible`; `value`/`defaultValue` are always arrays; use `multiple` for multi-open | consumer-props.md |
| ToggleGroup `type="single"` / `"multiple"` | `multiple` boolean; values are arrays | consumer-props.md |
| Select `position="popper"` / `"item-aligned"` | `alignItemWithTrigger={false}` / default (`true`) on `SelectContent` | consumer-props.md; installed `components/ui/select.tsx` |
| Select `onValueChange={setState}` with `useState<string>` | The value widens to `string \| null`: `onValueChange={(v) => setState(v ?? fallback)}` | consumer-props.md; the overrides in `scripts/sync/overrides/registry/charts/` |
| Select items as inline JSX only | Base UI Select needs an `items` prop on the root for label lookup (see the official rule for placeholder and object values) | base-vs-radix.md → Select |
| Checkbox `checked="indeterminate"` | `indeterminate` boolean prop + boolean `checked` | consumer-props.md |
| Slider `onValueCommit` | `onValueCommitted` | consumer-props.md |
| Slider value shape | Keep arrays with **this** repo's wrapper: `defaultValue={[50]}` (one thumb), `[20, 80]` (range). The Base UI primitive accepts a plain number, and the official rule says so, but the installed `components/ui/slider.tsx` counts thumbs from an array and falls back to `[min, max]`, so a scalar renders **two** thumbs (verified on `/components/slider`). Controlled `onValueChange` may need a `number[]` cast | base-vs-radix.md → Slider; installed `components/ui/slider.tsx` |
| Tabs `activationMode="manual"` | Remove it: Base UI tabs are manual by default; `activateOnFocus` on the list opts into automatic | consumer-props.md |
| TooltipProvider `delayDuration` | `delay` | consumer-props.md |
| Tooltip `disableHoverableContent` | No equivalent; remove it and accept the behavior change | consumer-props.md |
| Popover/HoverCard `openDelay`/`closeDelay` on Root | `delay` / `closeDelay` on the **Trigger** | consumer-props.md |
| Dialog `onOpenAutoFocus` / `onCloseAutoFocus` | `initialFocus` / `finalFocus` (element or ref) on the content | consumer-props.md; `reference/components/dialog/api.md` |
| Dialog `onEscapeKeyDown` / `onInteractOutside` | Consolidated into `onOpenChange(open, eventDetails)`; check `eventDetails.reason` | consumer-props.md; `@base-ui/react/dialog` types |
| Avatar image `delayMs` | `delay` | consumer-props.md |
| ScrollArea `type="always"` | Removed | consumer-props.md |
| Separator `decorative` | Removed | consumer-props.md |
| ContextMenu Root `modal`, Trigger `disabled` | Removed: gate the trigger yourself | consumer-props.md |
| DirectionProvider `dir="rtl"` | `direction="rtl"` | consumer-props.md; `components/ui/direction.tsx` |
| Menu checkbox/radio items close on select | `closeOnClick` defaults to false on CheckboxItem/RadioItem | consumer-props.md |

## Styling hooks

| Radix habit (X) | Base UI (Y) | Source |
|---|---|---|
| `data-[state=open]:…` / `data-[state=closed]:…` | `data-open:…` / `data-closed:…` | universal-patterns.md → Data attributes |
| `data-[state=checked]` | `data-checked` (see the installed ui files, e.g. `has-data-checked:` in `components/ui/field.tsx`) | installed source |
| `--radix-popover-trigger-width` | `--anchor-width` | universal-patterns.md → CSS custom properties |
| `--radix-…-content-transform-origin` | `--transform-origin` | universal-patterns.md |
| `--radix-…-content-available-height` | `--available-height` | universal-patterns.md |
| `--radix-accordion-content-height` | `--accordion-panel-height` | universal-patterns.md |

## Old shadcn wrappers that no longer exist here

| Radix-era code | Use | Source |
|---|---|---|
| `Form`, `FormField`, `FormItem`, `FormLabel`, `FormControl`, `FormMessage` (react-hook-form context wrappers) | `Field` family + `Controller`: `reference/components/field/AI-GUIDE.md` | upstream `form` registry entry has no files (`reference/SYNC-REPORT.md`) |
| `toast()` from a Radix `useToast` hook | `reference/components/toast/AI-GUIDE.md` (Base UI toast) or `sonner` (installed as `components/ui/sonner.tsx`) | installed source |

## How to check your code

Search your diff for `asChild`, `@radix-ui/`, `data-[state=`, and `--radix-`. This repo's `npm run verify` fails on `asChild` and `@radix-ui/` in authored code.
