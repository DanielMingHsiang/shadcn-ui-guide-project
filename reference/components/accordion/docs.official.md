# Accordion

A vertically stacked set of interactive headings that each reveal a section of content.

Demo: `registry/examples/accordion-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add accordion
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/accordion.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
```

```tsx showLineNumbers
<Accordion defaultValue={["item-1"]}>
  <AccordionItem value="item-1">
    <AccordionTrigger>Is it accessible?</AccordionTrigger>
    <AccordionContent>
      Yes. It adheres to the WAI-ARIA design pattern.
    </AccordionContent>
  </AccordionItem>
</Accordion>
```

## Composition

Use the following composition to build an `Accordion`:

```text
Accordion
├── AccordionItem
│   ├── AccordionTrigger
│   └── AccordionContent
└── AccordionItem
    ├── AccordionTrigger
    └── AccordionContent
```

## Basic

A basic accordion that shows one item at a time. The first item is open by default.

Demo: `registry/examples/accordion-basic.tsx`

## Multiple

Use the `multiple` prop to allow multiple items to be open at the same time.

Demo: `registry/examples/accordion-multiple.tsx`

## Disabled

Use the `disabled` prop on `AccordionItem` to disable individual items.

Demo: `registry/examples/accordion-disabled.tsx`

## Borders

Add `border` to the `Accordion` and `border-b last:border-b-0` to the `AccordionItem` to add borders to the items.

Demo: `registry/examples/accordion-borders.tsx`

## Card

Wrap the `Accordion` in a `Card` component.

Demo: `registry/examples/accordion-card.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/accordion-rtl.tsx`

## API Reference

See the [Base UI](https://base-ui.com/react/components/accordion#api-reference) documentation for more information.
