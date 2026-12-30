---
component: tabs
category: Navigation & layout
primitive: "@base-ui/react/tabs"
related: [toggle-group, accordion, navigation-menu, sidebar, select, card]
authored: true
---

# Tabs — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/tabs.tsx`

## 1. When to use

Use **Tabs** to switch between sibling panels of one context where only one is visible at a time: Account / Password, Preview / Code, Overview / Analytics / Reports. Tabs render ARIA `tablist` / `tab` / `tabpanel` with roving arrow-key focus, and the panel content lives in the same page.

| Need | Use instead |
|---|---|
| Pick a value or filter that changes the same content (Daily / Weekly view of one chart) | ToggleGroup |
| Several sections that may be open at once, or long stacked content | Accordion |
| Navigate between pages / routes | Links styled as tabs (`TabsList` look-alike `nav`), NavigationMenu, or Sidebar |
| Many sections (more than ~6) or labels that do not fit on mobile | Select (or a Select fallback for small screens, `snippets/responsive-tabs-select.tsx`) |
| Step-by-step flow with order and validation | A stepper / wizard, not tabs |

## 2. Anatomy

From the official composition (`docs.official.md` → Composition):

```text
Tabs              Base UI Tabs.Root (div): value / defaultValue / onValueChange / orientation
├── TabsList      Tabs.List (div role="tablist"): variant "default" | "line"; activateOnFocus, loopFocus
│   ├── TabsTrigger  Tabs.Tab (button role="tab"): value (required), disabled
│   └── TabsTrigger
├── TabsContent   Tabs.Panel (div role="tabpanel"): value (required), keepMounted
└── TabsContent
```

- Exports (`api.md`): `Tabs`, `TabsList`, `TabsTrigger`, `TabsContent`, `tabsListVariants`. Base UI's `Tabs.Indicator` is not wrapped; the line variant draws its underline with an `after:` pseudo-element instead.
- `TabsTrigger` must be inside `TabsList` (`.claude/skills/shadcn/rules/composition.md`).
- Each `TabsTrigger value` needs a `TabsContent` with the same `value`; values may be any type, strings are simplest.

## 3. Patterns

**Uncontrolled.** `defaultValue` names the initially active tab (`registry/examples/tabs-demo.tsx`, each panel holding a Card). If omitted, Base UI defaults to `0`; with string values always pass `defaultValue` explicitly.

**Controlled.** `value` + `onValueChange` when the active tab must be read or set from outside: sync to the URL, jump to a tab after an action, or share state with a Select. `onValueChange(value, eventDetails)`: `value` is typed `any`, narrow it before storing. Snippet: `snippets/controlled-tabs.tsx` (URL hash sync, typed values).

**Responsive.** On small screens show a Select bound to the same state and hide the `TabsList` (`md:hidden` / `hidden md:flex`). Snippet: `snippets/responsive-tabs-select.tsx`; official layout `registry/blocks/dashboard-01/components/data-table.tsx` (also badges inside triggers).

**Line style.** `variant="line"` on `TabsList` (underline under the active tab): `registry/examples/tabs-line.tsx`.

**Vertical.** `orientation="vertical"` on `Tabs`: list becomes a column, triggers left-aligned, arrow keys switch to Up/Down: `registry/examples/tabs-vertical.tsx`. Combined with the line variant in `snippets/settings-tabs.tsx`.

**Icons and badges.** Put the lucide icon as a child before the label; the trigger sizes SVGs to `size-4` unless the icon has its own `size-*` class: `registry/examples/tabs-icons.tsx`.

**Disabled tab.** `disabled` on `TabsTrigger` (`registry/examples/tabs-disabled.tsx`). Do not make the default tab disabled during SSR (see Pitfalls).

**Keep state across tabs.** Inactive panels **unmount** by default; `keepMounted` on `TabsContent` keeps them in the DOM (hidden), preserving uncontrolled inputs, scroll position and loaded iframes. Snippet: `snippets/settings-tabs.tsx`.

**Trigger rendering something else.** Compose with `render` (`render={<a href="#code" />}` + nativeButton={false} on `TabsTrigger`). For real route navigation prefer links, not tabs.

## 4. Styling & customization

- **Variants.** `variant` on `TabsList`: `default` (muted pill background, active trigger `bg-background` + shadow) or `line` (transparent, underline via `after:`). `tabsListVariants` is exported for look-alike components.
- **Full-width list.** `className="w-full"` on `TabsList`; triggers are `flex-1` so they share the width equally (`registry/showcase/tabs-example.tsx`).
- **State selectors.** Active tab: `data-active` (Tailwind variant `data-active:`); disabled: `data-disabled` / `aria-disabled`; hidden panel: `data-hidden`; orientation: `data-horizontal:` / `data-vertical:` (custom variants from `shadcn/tailwind.css`). Direction-aware animation: `data-[activation-direction=right]:…` on panels.
- **Group selectors.** `Tabs` sets `group/tabs`, `TabsList` sets `group/tabs-list` with `data-variant`; style children with `group-data-vertical/tabs:…` or `group-data-[variant=line]/tabs-list:…` instead of editing the ui file.
- **Layout.** `Tabs` is a flex column with `gap-2` when horizontal; override spacing with `className="gap-6"`. `TabsContent` is `flex-1 text-sm`; add padding or a Card inside rather than on the list.
- **Slots.** `data-slot="tabs" | "tabs-list" | "tabs-trigger" | "tabs-content"`; badges in triggers can be restyled from the list: `**:data-[slot=badge]:size-5` (dashboard-01).
- **Tokens.** `--muted` (list background), `--background` / `--input` (active trigger, dark mode), `--foreground`, `--muted-foreground`, `--ring` (focus) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/tabs.tsx`, used by `registry/examples/tabs-rtl.tsx` (`reference/guides/rtl/index.official.md`).

## 5. Extending

- **Domain wrapper.** Accept a typed array of sections (`value`, `label`, `icon`, `content`, `disabled`) and render list + panels from it, so triggers and panels can never get out of sync. Snippet: `snippets/settings-tabs.tsx`.
- **Sliding indicator.** For an animated pill or underline, add Base UI's `Tabs.Indicator` (import `Tabs as TabsPrimitive` from `@base-ui/react/tabs`) inside your own list wrapper; it exposes `--active-tab-left`, `--active-tab-width`, … CSS variables (`reference/official-skills/migrate-radix-to-base/disclosure.md` → tabs). Keep it in a new component rather than editing `components/ui/tabs.tsx`.
- **Automatic activation.** `activateOnFocus` on `TabsList` selects a tab as soon as arrow keys focus it (Radix's default behavior). Use it for cheap panels; keep the default (manual, Enter/Space) when panels fetch data.
- **Lazy data.** Because inactive panels unmount, put data fetching inside each panel component; it runs when the tab is first shown. Add `keepMounted` only where re-fetching or resetting is a problem.

## 6. Accessibility

- Base UI sets `role="tablist"` (with `aria-orientation` when vertical), `role="tab"` with `aria-selected` / `aria-controls`, and `role="tabpanel"` with `aria-labelledby` pointing at its tab; inactive panels get `hidden` and `inert`.
- Keyboard: arrow keys move focus between tabs (Left/Right, or Up/Down when vertical), looping by default (`loopFocus`); Enter/Space activates unless `activateOnFocus` is set; Home/End jump to the ends. Tab from the list moves into the active panel (the active panel is focusable).
- Icon-only triggers need an accessible name (`aria-label` or an `sr-only` span).
- Do not use tabs for site navigation: screen readers announce them as tabs, not links.

## 7. Pitfalls

- **Arrow keys move focus but the panel does not change.** Cause: Base UI defaults to manual activation (Radix was automatic). Fix: press Enter/Space, or add `activateOnFocus` to `TabsList` (`reference/official-skills/migrate-radix-to-base/consumer-props.md`). The old `activationMode` prop does not exist.
- **Radix active selectors.** `data-[state=active]:…` on triggers and `data-[state=inactive]` on panels never match Base UI attributes. Fix: `data-active:` on `TabsTrigger`, `data-hidden` on `TabsContent` (`reference/official-skills/migrate-radix-to-base/class-mapping.md`).
- **Form input lost after switching tabs.** Cause: inactive panels unmount. Fix: `keepMounted` on `TabsContent`, or lift the state up (`snippets/settings-tabs.tsx`). Radix `forceMount` is now `keepMounted`.
- **No tab selected / wrong tab on load.** Cause: `defaultValue` omitted (defaults to `0`, which matches no string value) or a typo in a value. Fix: always pass `defaultValue` (or `value`) matching a trigger.
- **First (disabled) tab flashes active with SSR.** Cause: during pre-rendering Base UI cannot know which tabs are disabled. Fix: set `defaultValue` / `value` to an enabled tab (`node_modules/@base-ui/react/tabs/tab/TabsTab.d.ts`).
- **`onValueChange` fires without a click.** Cause: uncontrolled roots report automatic selections with `eventDetails.reason` `"initial"`, `"disabled"` or `"missing"`. Fix: ignore non-`"none"` reasons for analytics.
- **Typed state breaks on `onValueChange={setTab}`.** Cause: value is `any`. Fix: narrow with a type guard (`snippets/controlled-tabs.tsx`).
- **`TabsTrigger` outside `TabsList`.** Breaks keyboard navigation and ARIA. Fix: always nest in `TabsList` (official composition rule).
- **`asChild` on a trigger.** Fix: `render`, plus nativeButton={false} when rendering a non-button (`.claude/skills/shadcn/rules/base-vs-radix.md`).
- **Responsive Select and tabs drift apart.** Cause: each has its own `defaultValue` (as in dashboard-01). Fix: one controlled `value` for both (`snippets/responsive-tabs-select.tsx`).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/tabs.json`. Add `card.json` if you copy the demo's Card panels; `select.json`, `label.json`, `badge.json`, `field.json`, `input.json`, `switch.json` for the snippets. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react`, `class-variance-authority`, `cn` (`lucide-react` only for icons).
- [ ] Tokens `--muted`, `--background`, `--foreground`, `--muted-foreground`, `--input`, `--ring` exist (`reference/theming/tokens.md`); `@import "shadcn/tailwind.css"` is present (it defines the `data-active`, `data-horizontal`, `data-vertical` variants the ui file uses).
- [ ] No provider required.
- [ ] Existing customized `components/ui/tabs.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
