# Popover

Displays rich content in a portal, triggered by a button.

Demo: `registry/examples/popover-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add popover
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/popover.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"
```

```tsx showLineNumbers
<Popover>
  <PopoverTrigger render={<Button variant="outline" />}>
    Open Popover
  </PopoverTrigger>
  <PopoverContent>
    <PopoverHeader>
      <PopoverTitle>Title</PopoverTitle>
      <PopoverDescription>Description text here.</PopoverDescription>
    </PopoverHeader>
  </PopoverContent>
</Popover>
```

## Composition

Use the following composition to build a `Popover`:

```text
Popover
├── PopoverTrigger
└── PopoverContent
```

## Basic

A simple popover with a header, title, and description.

Demo: `registry/examples/popover-basic.tsx`

## Align

Use the `align` prop on `PopoverContent` to control the horizontal alignment.

Demo: `registry/examples/popover-alignments.tsx`

## With Form

A popover with form fields inside.

Demo: `registry/examples/popover-form.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/popover-rtl.tsx`

## API Reference

See the [Base UI Popover](https://base-ui.com/react/components/popover#api-reference) documentation.
