# Checkbox

A control that allows the user to toggle between checked and not checked.

Demo: `registry/examples/checkbox-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add checkbox
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/checkbox.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx
import { Checkbox } from "@/components/ui/checkbox"
```

```tsx
<Checkbox />
```

## Checked State

Use `defaultChecked` for uncontrolled checkboxes, or `checked` and
`onCheckedChange` to control the state.

```tsx showLineNumbers
import * as React from "react"

export function Example() {
  const [checked, setChecked] = React.useState(false)

  return <Checkbox checked={checked} onCheckedChange={setChecked} />
}
```

## Invalid State

Set `aria-invalid` on the checkbox and `data-invalid` on the field wrapper to
show the invalid styles.

Demo: `registry/examples/checkbox-invalid.tsx`

## Basic

Pair the checkbox with `Field` and `FieldLabel` for proper layout and labeling.

Demo: `registry/examples/checkbox-basic.tsx`

## Description

Use `FieldContent` and `FieldDescription` for helper text.

Demo: `registry/examples/checkbox-description.tsx`

## Disabled

Use the `disabled` prop to prevent interaction and add the `data-disabled` attribute to the `<Field>` component for disabled styles.

Demo: `registry/examples/checkbox-disabled.tsx`

## Group

Use multiple fields to create a checkbox list.

Demo: `registry/examples/checkbox-group.tsx`

## Table

Demo: `registry/examples/checkbox-table.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/checkbox-rtl.tsx`

## API Reference

See the [Base UI](https://base-ui.com/react/components/checkbox#api-reference) documentation for more information.
