# Input

A text input component for forms and user data entry with built-in styling and accessibility features.

Demo: `registry/examples/input-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add input
```

**Manual**

1. Copy and paste the following code into your project.

Source: `components/ui/input.tsx`

2. Update the import paths to match your project setup.

## Usage

```tsx
import { Input } from "@/components/ui/input"
```

```tsx
<Input />
```

## Basic

Demo: `registry/examples/input-basic.tsx`

## Field

Use `Field`, `FieldLabel`, and `FieldDescription` to create an input with a
label and description.

Demo: `registry/examples/input-field.tsx`

## Field Group

Use `FieldGroup` to show multiple `Field` blocks and to build forms.

Demo: `registry/examples/input-fieldgroup.tsx`

## Disabled

Use the `disabled` prop to disable the input. To style the disabled state, add the `data-disabled` attribute to the `Field` component.

Demo: `registry/examples/input-disabled.tsx`

## Invalid

Use the `aria-invalid` prop to mark the input as invalid. To style the invalid state, add the `data-invalid` attribute to the `Field` component.

Demo: `registry/examples/input-invalid.tsx`

## File

Use the `type="file"` prop to create a file input.

Demo: `registry/examples/input-file.tsx`

## Inline

Use `Field` with `orientation="horizontal"` to create an inline input.
Pair with `Button` to create a search input with a button.

Demo: `registry/examples/input-inline.tsx`

## Grid

Use a grid layout to place multiple inputs side by side.

Demo: `registry/examples/input-grid.tsx`

## Required

Use the `required` attribute to indicate required inputs.

Demo: `registry/examples/input-required.tsx`

## Badge

Use `Badge` in the label to highlight a recommended field.

Demo: `registry/examples/input-badge.tsx`

## Input Group

To add icons, text, or buttons inside an input, use the `InputGroup` component. See the [Input Group](https://ui.shadcn.com/docs/components/input-group) (online) component for more examples.

Demo: `registry/examples/input-input-group.tsx`

## Button Group

To add buttons to an input, use the `ButtonGroup` component. See the [Button Group](https://ui.shadcn.com/docs/components/button-group) (online) component for more examples.

Demo: `registry/examples/input-button-group.tsx`

## Form

A full form example with multiple inputs, a select, and a button.

Demo: `registry/examples/input-form.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/input-rtl.tsx`
