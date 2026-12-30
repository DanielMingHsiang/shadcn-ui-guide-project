# Collapsible

An interactive component which expands/collapses a panel.

Demo: `registry/examples/collapsible-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add collapsible
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/collapsible.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
```

```tsx showLineNumbers
<Collapsible>
  <CollapsibleTrigger>Can I use this in my project?</CollapsibleTrigger>
  <CollapsibleContent>
    Yes. Free to use for personal and commercial projects. No attribution
    required.
  </CollapsibleContent>
</Collapsible>
```

## Composition

Use the following composition to build a `Collapsible`:

```text
Collapsible
├── CollapsibleTrigger
└── CollapsibleContent
```

## Controlled State

Use the `open` and `onOpenChange` props to control the state.

```tsx showLineNumbers
import * as React from "react"

export function Example() {
  const [open, setOpen] = React.useState(false)

  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger>Toggle</CollapsibleTrigger>
      <CollapsibleContent>Content</CollapsibleContent>
    </Collapsible>
  )
}
```

## Basic

Demo: `registry/examples/collapsible-basic.tsx`

## Settings Panel

Use a trigger button to reveal additional settings.

Demo: `registry/examples/collapsible-settings.tsx`

## File Tree

Use nested collapsibles to build a file tree. In a conversation, this is the [File Tree](../../ai-elements/file-tree/docs.official.md) pattern.

Demo: `registry/examples/collapsible-file-tree.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/collapsible-rtl.tsx`

## API Reference

See the [Base UI](https://base-ui.com/react/components/collapsible#api-reference) documentation for more information.
