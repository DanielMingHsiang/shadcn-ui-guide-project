# Dropdown Menu

Displays a menu to the user — such as a set of actions or functions — triggered by a button.

Demo: `registry/examples/dropdown-menu-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add dropdown-menu
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/dropdown-menu.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
```

```tsx showLineNumbers
<DropdownMenu>
  <DropdownMenuTrigger render={<Button variant="outline" />}>
    Open
  </DropdownMenuTrigger>
  <DropdownMenuContent>
    <DropdownMenuGroup>
      <DropdownMenuLabel>My Account</DropdownMenuLabel>
      <DropdownMenuItem>Profile</DropdownMenuItem>
      <DropdownMenuItem>Billing</DropdownMenuItem>
    </DropdownMenuGroup>
    <DropdownMenuSeparator />
    <DropdownMenuGroup>
      <DropdownMenuItem>Team</DropdownMenuItem>
      <DropdownMenuItem>Subscription</DropdownMenuItem>
    </DropdownMenuGroup>
  </DropdownMenuContent>
</DropdownMenu>
```

## Composition

Use the following composition to build a `DropdownMenu`:

```text
DropdownMenu
├── DropdownMenuTrigger
└── DropdownMenuContent
    ├── DropdownMenuGroup
    │   ├── DropdownMenuLabel
    │   ├── DropdownMenuItem
    │   └── DropdownMenuItem
    ├── DropdownMenuSeparator
    ├── DropdownMenuGroup
    │   ├── DropdownMenuLabel
    │   ├── DropdownMenuCheckboxItem
    │   └── DropdownMenuCheckboxItem
    ├── DropdownMenuSeparator
    ├── DropdownMenuGroup
    │   ├── DropdownMenuLabel
    │   └── DropdownMenuRadioGroup
    │       ├── DropdownMenuRadioItem
    │       └── DropdownMenuRadioItem
    └── DropdownMenuSub
        ├── DropdownMenuSubTrigger
        └── DropdownMenuSubContent
            └── DropdownMenuGroup
                ├── DropdownMenuLabel
                ├── DropdownMenuItem
                └── DropdownMenuItem
```

## Basic

A basic dropdown menu with labels and separators.

Demo: `registry/examples/dropdown-menu-basic.tsx`

## Submenu

Use `DropdownMenuSub` to nest secondary actions.

Demo: `registry/examples/dropdown-menu-submenu.tsx`

## Shortcuts

Add `DropdownMenuShortcut` to show keyboard hints.

Demo: `registry/examples/dropdown-menu-shortcuts.tsx`

## Icons

Combine icons with labels for quick scanning.

Demo: `registry/examples/dropdown-menu-icons.tsx`

## Checkboxes

Use `DropdownMenuCheckboxItem` for toggles.

Demo: `registry/examples/dropdown-menu-checkboxes.tsx`

## Checkboxes Icons

Add icons to checkbox items.

Demo: `registry/examples/dropdown-menu-checkboxes-icons.tsx`

## Radio Group

Use `DropdownMenuRadioGroup` for exclusive choices.

Demo: `registry/examples/dropdown-menu-radio-group.tsx`

## Radio Icons

Show radio options with icons.

Demo: `registry/examples/dropdown-menu-radio-icons.tsx`

## Destructive

Use `variant="destructive"` for irreversible actions.

Demo: `registry/examples/dropdown-menu-destructive.tsx`

## Avatar

An account switcher dropdown triggered by an avatar.

Demo: `registry/examples/dropdown-menu-avatar.tsx`

## Complex

A richer example combining groups, icons, and submenus.

Demo: `registry/examples/dropdown-menu-complex.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/dropdown-menu-rtl.tsx`

## API Reference

See the [Base UI documentation](https://base-ui.com/react/components/menu) for the full API reference.
