# Icons — authored guide

> Non-official. Official rules: `.claude/skills/shadcn/rules/icons.md`, which wins on conflict.

## Library

This reference uses **lucide** (`components.json` → `"iconLibrary": "lucide"`, package `lucide-react`). Import icons by name:

```tsx
import { ArrowRightIcon, SearchIcon } from "lucide-react"
```

Upstream showcase files use a site-only `<IconPlaceholder lucide="…" tabler="…" …/>` that switches libraries on ui.shadcn.com. The sync rewrites every one to a direct lucide import, so you will not see it here. Never write `IconPlaceholder` in a project; the verify gate rejects it.

## Rules that matter (from the official skill)

- **Icons in buttons** use `data-icon="inline-start"` (before the label) or `data-icon="inline-end"` (after it). The button adjusts its padding for them (see the `has-data-[icon=inline-start]` classes in `components/ui/button.tsx`).
- **No sizing classes** on icons inside shadcn components (Button, menu items, Alert, Sidebar parts…): the components size icons through `[&_svg:not([class*='size-'])]:size-4` style rules. Add `size-*` only when you deliberately want a different size.
- **Icon-only buttons** use `size="icon"` (or `icon-xs`, `icon-sm`, `icon-lg`) and need an accessible name: `aria-label="Close"` or `<span className="sr-only">Close</span>`.
- **Pass icon components, not strings**, when you build data-driven UIs (nav items, menus): `{ title: "Inbox", icon: InboxIcon }` then `<item.icon />`.

## Offline

`lucide-react` ships every icon inside the package, so no network access is needed. Do not use icon CDNs or `<img src="https://…svg">`.

## Switching icon library

1. Change `iconLibrary` in `components.json` (`lucide`, `tabler`, `hugeicons`, `phosphor`, `remixicon` are the libraries upstream supports).
2. Install the package from your npm mirror (e.g. `@tabler/icons-react`).
3. Replace imports in your own code; installed `components/ui/*` files import lucide internally (e.g. `XIcon` in `dialog.tsx`, `ChevronDownIcon` in `select.tsx`). Change those imports by hand, or re-add the components with the CLI after switching (`reference/guides/offline-integration.guide.md`).
