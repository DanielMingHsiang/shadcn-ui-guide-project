---
component: accordion
category: Navigation & layout
primitive: "@base-ui/react/accordion"
related: [collapsible, tabs, card, sidebar]
authored: true
---

# Accordion — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/accordion.tsx`

## 1. When to use

Use **Accordion** for a vertical stack of headed sections where each body can expand or collapse: FAQs, settings groups, product details, filter sections. Each trigger is a button inside an `<h3>`, with a chevron that flips when open. Single mode (default) opens one item at a time; `multiple` allows several.

| Need | Use instead |
|---|---|
| One show/hide region with your own trigger (a "Show more" button, a sidebar group) | Collapsible |
| Switch between sibling panels with exactly one visible, labels side by side | Tabs |
| Navigation tree in an app sidebar | Sidebar + Collapsible (`reference/components/sidebar/AI-GUIDE.md`) |
| Content that must stay visible (critical info, form errors) | Plain sections / Card, not hidden panels |

Official demos: `registry/examples/accordion-basic.tsx` (single, first open), `accordion-multiple.tsx`, `accordion-disabled.tsx`, `accordion-borders.tsx`, `accordion-card.tsx`; all variants in `registry/showcase/accordion-example.tsx`. Controlled "expand all / collapse all" plus find-in-page: `snippets/controlled-faq.tsx` (no official demo shows controlled use).

## 4. Styling & customization

- **Value shape.** `defaultValue` / `value` are always arrays (`defaultValue={["item-1"]}`), also in single mode; `onValueChange(value, eventDetails)` receives an array. Give each `AccordionItem` a stable `value` (Base UI falls back to the index otherwise).
- **Borders and cards.** Items get `not-last:border-b` by default. Bordered box: `className="rounded-lg border"` on `Accordion` and `className="border-b px-4 last:border-b-0"` on items (`registry/examples/accordion-borders.tsx`); inside a Card: `registry/examples/accordion-card.tsx`.
- **`className` on `AccordionContent` lands on the inner div**, not on the Base UI Panel. Use it for padding and typography (`pb-4`, `text-muted-foreground`); the Panel's `overflow-hidden` and open/close animation stay fixed in the ui file.
- **State selectors.** Item and Panel: `data-open` (presence; closed = absence), `data-disabled`, `data-index`; Trigger: `data-panel-open` and `aria-expanded`. The chevron swap uses `group-aria-expanded/accordion-trigger:`; reuse that group for custom trigger content.
- **Icons.** The trigger always renders `ChevronDownIcon` / `ChevronUpIcon` with `data-slot="accordion-trigger-icon"`. Hide them from a parent with `**:data-[slot=accordion-trigger-icon]:hidden` and add your own icon, or edit the ui file for an app-wide change.
- **Animation.** Height animates through `--accordion-panel-height` (`animate-accordion-down` from `tw-animate-css`). Keep `@import "tw-animate-css"` in the global CSS.
- **Tokens.** `--foreground`, `--muted-foreground` (icons), `--ring` (focus ring), `--border` via `border-b` (`reference/theming/tokens.md`).
- **Heading level.** `AccordionTrigger` wraps itself in `AccordionPrimitive.Header` (an `<h3>`). For a different level, build a local trigger with `render={<h2 />}` on the Base UI Header rather than changing every accordion.
- **RTL.** `components/ui-rtl/accordion.tsx`, demo `registry/examples/accordion-rtl.tsx`.

## 7. Pitfalls

- **Radix `type="single" collapsible`.** Symptom: TypeScript errors on `type` / `collapsible`, or nothing opens. Cause: Base UI has no `type`/`collapsible`; single mode is always collapsible. Fix: remove both; use `multiple` for multi-open (`.claude/skills/shadcn/rules/base-vs-radix.md` → Accordion).
- **String `defaultValue`.** Symptom: no item open initially. Cause: `defaultValue="item-1"`. Fix: `defaultValue={["item-1"]}`; same for `value`. Controlled state is `string[]`; unwrap `value[0]` for single mode.
- **Forbidding "all closed".** Radix collapsible={false} has no equivalent. Fix: control `value` and ignore updates where the array is empty (`reference/official-skills/migrate-radix-to-base/disclosure.md`).
- **Radix selectors and CSS vars.** `data-[state=open]` and `--radix-accordion-content-height` do not exist. Fix: `data-open:` on Item/Panel, `data-panel-open:` on Trigger, `--accordion-panel-height` (`reference/official-skills/migrate-radix-to-base/class-mapping.md`).
- **`forceMount` for SEO / find-in-page.** Fix: `keepMounted` keeps closed panels in the DOM; `hiddenUntilFound` additionally lets browser search find and open them (`snippets/controlled-faq.tsx`).
- **Disabled styling via `disabled:`.** The trigger exposes `aria-disabled` / `data-disabled`; the ui file already styles `aria-disabled:opacity-50`. Use `aria-disabled:` / `data-disabled:` in overrides.
- **Interactive elements inside the trigger.** A button or link inside `AccordionTrigger` creates nested interactive content. Fix: put actions in the content, or beside the accordion.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/accordion.json` (add `card.json` for the card demo, `button.json` for the snippet). Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react` (chevrons).
- [ ] Global CSS keeps `@import "tw-animate-css"` (accordion keyframes) and `@import "shadcn/tailwind.css"` (`data-open` variant); tokens per `reference/theming/tokens.md`.
- [ ] No provider required.
- [ ] Existing customized `components/ui/accordion.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
