# Textarea

Displays a form textarea or a component that looks like a textarea.

Demo: `registry/examples/textarea-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add textarea
```

**Manual**

1. Copy and paste the following code into your project.

Source: `components/ui/textarea.tsx`

2. Update the import paths to match your project setup.

## Usage

```tsx
import { Textarea } from "@/components/ui/textarea"
```

```tsx
<Textarea />
```

## Field

Use `Field`, `FieldLabel`, and `FieldDescription` to create a textarea with a label and description.

Demo: `registry/examples/textarea-field.tsx`

## Disabled

Use the `disabled` prop to disable the textarea. To style the disabled state, add the `data-disabled` attribute to the `Field` component.

Demo: `registry/examples/textarea-disabled.tsx`

## Invalid

Use the `aria-invalid` prop to mark the textarea as invalid. To style the invalid state, add the `data-invalid` attribute to the `Field` component.

Demo: `registry/examples/textarea-invalid.tsx`

## Button

Pair with `Button` to create a textarea with a submit button.

Demo: `registry/examples/textarea-button.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/textarea-rtl.tsx`
