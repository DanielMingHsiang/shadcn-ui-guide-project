# Command

Command menu for search and quick actions.

Demo: `registry/examples/command-demo.tsx`

## About

The `<Command />` component uses the [`cmdk`](https://github.com/dip/cmdk) component by [Dip](https://www.dip.org/).

## Installation

**Command**

```bash
npx shadcn@latest add command
```

**Manual**

1. Install the following dependencies:

```bash
npm install cmdk
```

2. Copy and paste the following code into your project.

Source: `components/ui/command.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
```

```tsx showLineNumbers
<Command className="max-w-sm rounded-lg border">
  <CommandInput placeholder="Type a command or search..." />
  <CommandList>
    <CommandEmpty>No results found.</CommandEmpty>
    <CommandGroup heading="Suggestions">
      <CommandItem>Calendar</CommandItem>
      <CommandItem>Search Emoji</CommandItem>
      <CommandItem>Calculator</CommandItem>
    </CommandGroup>
    <CommandSeparator />
    <CommandGroup heading="Settings">
      <CommandItem>Profile</CommandItem>
      <CommandItem>Billing</CommandItem>
      <CommandItem>Settings</CommandItem>
    </CommandGroup>
  </CommandList>
</Command>
```

## Composition

Use the following composition to build a `Command`:

```text
Command
├── CommandInput
└── CommandList
    ├── CommandEmpty
    ├── CommandGroup
    │   ├── CommandItem
    │   └── CommandItem
    ├── CommandSeparator
    └── CommandGroup
        ├── CommandItem
        └── CommandItem
```

## Basic

A simple command menu in a dialog.

Demo: `registry/examples/command-basic.tsx`

## Shortcuts

Demo: `registry/examples/command-shortcuts.tsx`

## Groups

A command menu with groups, icons and separators.

Demo: `registry/examples/command-groups.tsx`

## Scrollable

Scrollable command menu with multiple items.

Demo: `registry/examples/command-scrollable.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/command-rtl.tsx`

## API Reference

See the [cmdk](https://github.com/dip/cmdk) documentation for more information.
