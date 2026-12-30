# Label

Renders an accessible label associated with controls.

Demo: `registry/examples/label-demo.tsx`

> **Note:** For form fields, use the [Field](../field/docs.official.md) component which
> includes built-in label, description, and error handling.

## Installation

**Command**

```bash
npx shadcn@latest add label
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/label.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx
import { Label } from "@/components/ui/label"
```

```tsx
<Label htmlFor="email">Your email address</Label>
```

## Label in Field

For form fields, use the [Field](../field/docs.official.md) component which
includes built-in `FieldLabel`, `FieldDescription`, and `FieldError` components.

```tsx
<Field>
  <FieldLabel htmlFor="email">Your email address</FieldLabel>
  <Input id="email" />
</Field>
```

Demo: `registry/examples/field-demo.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/label-rtl.tsx`

## API Reference

See the [Base UI Label](https://base-ui.com/react/components/label#api-reference) documentation for more information.
