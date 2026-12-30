# Context Menu

Displays a menu of actions triggered by a right click.

Demo: `registry/examples/context-menu-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add context-menu
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/context-menu.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu"
```

```tsx showLineNumbers
<ContextMenu>
  <ContextMenuTrigger>Right click here</ContextMenuTrigger>
  <ContextMenuContent>
    <ContextMenuItem>Profile</ContextMenuItem>
    <ContextMenuItem>Billing</ContextMenuItem>
    <ContextMenuItem>Team</ContextMenuItem>
    <ContextMenuItem>Subscription</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## Composition

Use the following composition to build a `ContextMenu`:

```text
ContextMenu
├── ContextMenuTrigger
└── ContextMenuContent
    ├── ContextMenuGroup
    │   ├── ContextMenuLabel
    │   ├── ContextMenuItem
    │   └── ContextMenuItem
    ├── ContextMenuSeparator
    ├── ContextMenuGroup
    │   ├── ContextMenuLabel
    │   ├── ContextMenuCheckboxItem
    │   └── ContextMenuCheckboxItem
    ├── ContextMenuSeparator
    ├── ContextMenuGroup
    │   ├── ContextMenuLabel
    │   └── ContextMenuRadioGroup
    │       ├── ContextMenuRadioItem
    │       └── ContextMenuRadioItem
    └── ContextMenuSub
        ├── ContextMenuSubTrigger
        └── ContextMenuSubContent
            └── ContextMenuGroup
                ├── ContextMenuItem
                └── ContextMenuItem
```

## Basic

A simple context menu with a few actions.

Demo: `registry/examples/context-menu-basic.tsx`

## Submenu

Use `ContextMenuSub` to nest secondary actions.

Demo: `registry/examples/context-menu-submenu.tsx`

## Shortcuts

Add `ContextMenuShortcut` to show keyboard hints.

Demo: `registry/examples/context-menu-shortcuts.tsx`

## Groups

Group related actions and separate them with dividers.

Demo: `registry/examples/context-menu-groups.tsx`

## Icons

Combine icons with labels for quick scanning.

Demo: `registry/examples/context-menu-icons.tsx`

## Checkboxes

Use `ContextMenuCheckboxItem` for toggles.

Demo: `registry/examples/context-menu-checkboxes.tsx`

## Radio

Use `ContextMenuRadioItem` for exclusive choices.

Demo: `registry/examples/context-menu-radio.tsx`

## Destructive

Use `variant="destructive"` to style the menu item as destructive.

Demo: `registry/examples/context-menu-destructive.tsx`

## Sides

Control submenu placement with side and align props.

Demo: `registry/examples/context-menu-sides.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/context-menu-rtl.tsx`

Use `side="inline-end"` to place the menu on the logical right side of the trigger.

```tsx showLineNumbers
<ContextMenu>
  <ContextMenuTrigger>Right click here</ContextMenuTrigger>
  <ContextMenuContent side="inline-end">
    <ContextMenuItem>Profile</ContextMenuItem>
    <ContextMenuItem>Billing</ContextMenuItem>
    <ContextMenuItem>Team</ContextMenuItem>
    <ContextMenuItem>Subscription</ContextMenuItem>
  </ContextMenuContent>
</ContextMenu>
```

## API Reference

See the [Base UI](https://base-ui.com/react/components/context-menu#api-reference) documentation for more information.
