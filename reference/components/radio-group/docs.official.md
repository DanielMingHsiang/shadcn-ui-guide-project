# Radio Group

A set of checkable buttons—known as radio buttons—where no more than one of the buttons can be checked at a time.

Demo: `registry/examples/radio-group-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add radio-group
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/radio-group.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
```

```tsx showLineNumbers
<RadioGroup defaultValue="option-one">
  <div className="flex items-center gap-3">
    <RadioGroupItem value="option-one" id="option-one" />
    <Label htmlFor="option-one">Option One</Label>
  </div>
  <div className="flex items-center gap-3">
    <RadioGroupItem value="option-two" id="option-two" />
    <Label htmlFor="option-two">Option Two</Label>
  </div>
</RadioGroup>
```

## Composition

Use the following composition to build a `RadioGroup`:

```text
RadioGroup
├── RadioGroupItem
└── RadioGroupItem
```

## Description

Radio group items with a description using the `Field` component.

Demo: `registry/examples/radio-group-description.tsx`

## Choice Card

Use `FieldLabel` to wrap the entire `Field` for a clickable card-style selection.

Demo: `registry/examples/radio-group-choice-card.tsx`

## Fieldset

Use `FieldSet` and `FieldLegend` to group radio items with a label and description.

Demo: `registry/examples/radio-group-fieldset.tsx`

## Disabled

Use the `disabled` prop on `RadioGroup` to disable all items.

Demo: `registry/examples/radio-group-disabled.tsx`

## Invalid

Use `aria-invalid` on `RadioGroupItem` and `data-invalid` on `Field` to show validation errors.

Demo: `registry/examples/radio-group-invalid.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/radio-group-rtl.tsx`

## API Reference

See the [Base UI Radio Group](https://base-ui.com/react/components/radio-group#api-reference) documentation.
