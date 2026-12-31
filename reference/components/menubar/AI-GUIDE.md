---
component: menubar
category: Overlay
primitive: "@base-ui/react/menubar"
related: [dropdown-menu, context-menu, navigation-menu]
authored: true
---

# Menubar — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/menubar.tsx`

## 1. When to use

Use **Menubar** for a desktop-app style command bar (File / Edit / View / Profiles) in editors, IDE-like tools and admin consoles (`registry/examples/menubar-demo.tsx`). Base UI `Menubar` is only the horizontal container that handles roving focus between triggers. Every `MenubarMenu` inside it **is** a shadcn `DropdownMenu`: the installed `menubar.tsx` imports and re-wraps `components/ui/dropdown-menu.tsx`. All item, checkbox, radio and submenu patterns are therefore those in `reference/components/dropdown-menu/AI-GUIDE.md`.

| Need | Use instead |
|---|---|
| Site navigation with links and rich panels | NavigationMenu |
| One "Actions" button | DropdownMenu |
| Right-click actions on an object | ContextMenu |
| Grouped toolbar buttons (bold / italic) | ButtonGroup or ToggleGroup |
| Mobile navigation | Sheet or Drawer with a list |

Anatomy (`docs.official.md` → Composition): `Menubar` › `MenubarMenu`* › `MenubarTrigger` + `MenubarContent` › `MenubarGroup` (`MenubarLabel`, `MenubarItem`, …) / `MenubarSeparator` / `MenubarRadioGroup` / `MenubarSub` (`MenubarSubTrigger`, `MenubarSubContent`).

## 4. Styling & customization

- **Bar.** `flex h-8 items-center gap-0.5 rounded-lg border p-[3px]`. The trigger is `rounded-sm px-1.5 text-sm font-medium` and highlights with `hover:bg-muted aria-expanded:bg-muted`. Override with `className` on `Menubar` / `MenubarTrigger`. To remove the border for an app header: `className="border-none"`.
- **Content position.** `MenubarContent` defaults to `align="start"`, `alignOffset={-4}`, `sideOffset={8}`, so the menu lines up under the bar's padding. Change it with `side` / `align` / `sideOffset`.
- **Items.** `MenubarItem` passes everything to `DropdownMenuItem`, so `inset` and the destructive `variant` work. `MenubarShortcut` renders key hints (`⌘T`). Checkbox and radio items: `registry/examples/menubar-checkbox.tsx`, `registry/examples/menubar-radio.tsx`. Icons: `registry/examples/menubar-icons.tsx`. Submenus: `registry/examples/menubar-submenu.tsx`.
- **Bar-level behavior.** Root props on `Menubar`: `modal` (default `true`; for Menu Root, modal means page scroll locks and outside pointer interaction is blocked), `orientation` (default `horizontal`), `loopFocus` (default `true`), `disabled`. Try `modal={false}` when the page must keep scrolling while a menu is open.
- **State selectors.** The trigger gets `data-popup-open` / `aria-expanded` while its menu is open. Item and popup attributes are the same as DropdownMenu.
- **Tokens.** `--border`, `--muted` (trigger hover), `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground`, `--destructive` (`reference/theming/tokens.md`).
- **RTL.** `registry/examples/menubar-rtl.tsx`, `components/ui-rtl/menubar.tsx`.

## 7. Pitfalls

- **Copying only `menubar.tsx`.** Symptom: `Module not found: @/components/ui/dropdown-menu`. Cause: `menubar.tsx` imports `dropdown-menu.tsx`. Fix: install the registry item (it ships both files) or copy every file in the manual list of [deps.md](deps.md).
- **Editing `dropdown-menu.tsx` changes the menubar too.** That is expected, because the menubar parts are thin wrappers. To keep the two apart, style through `data-slot="menubar-*"` selectors or `className`, not by forking.
- **`MenubarLabel` outside a group crashes.** Error: "MenuGroupContext is missing…". Base UI `GroupLabel` must sit in `MenubarGroup` or `MenubarRadioGroup` (`.claude/skills/shadcn/rules/composition.md`).
- **`MenubarMenu` used outside `Menubar`.** It renders as a standalone dropdown without bar keyboard navigation. Use DropdownMenu directly in that case.
- **Radix habits.** `asChild` → `render` on `MenubarTrigger` / items. `onSelect` → `onClick` plus `closeOnClick`. Checkbox and radio items stay open by default (`closeOnClick` default `false`). `textValue` → `label`. The Radix root `value` / `onValueChange` for the open menu do not exist on Base UI `Menubar`; control each `MenubarMenu` with `open` / `onOpenChange` instead (`reference/official-skills/migrate-radix-to-base/menus.md`).
- **Menubar as a mobile nav.** Symptom: cramped triggers that are hard to tap. Fix: switch to a Sheet or Drawer below `md`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/menubar.json` (the item ships `components/ui/menubar.tsx` **and** `components/ui/dropdown-menu.tsx`).
- [ ] Packages from the npm mirror: `@base-ui/react`, `cn`, `lucide-react`.
- [ ] Tokens `--border`, `--muted`, `--popover`, `--popover-foreground`, `--accent`, `--accent-foreground` exist in the target's global CSS (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/menubar.tsx` **and** `dropdown-menu.tsx` were not overwritten. The CLI skips identical files and asks before replacing a different one (default No; non-interactive runs skip it); diff a customized dropdown-menu before accepting the item (`reference/target-project-snippet.md`).
