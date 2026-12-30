# Badge

Displays a badge or a component that looks like a badge.

Demo: `registry/examples/badge-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add badge
```

**Manual**

1. Copy and paste the following code into your project.

Source: `components/ui/badge.tsx`

2. Update the import paths to match your project setup.

## Usage

```tsx
import { Badge } from "@/components/ui/badge"
```

```tsx
<Badge variant="default | outline | secondary | destructive">Badge</Badge>
```

## Variants

Use the `variant` prop to change the variant of the badge.

Demo: `registry/examples/badge-variants.tsx`

## With Icon

You can render an icon inside the badge. Use `data-icon="inline-start"` to render the icon on the left and `data-icon="inline-end"` to render the icon on the right.

Demo: `registry/examples/badge-icon.tsx`

## With Spinner

You can render a spinner inside the badge. Remember to add the `data-icon="inline-start"` or `data-icon="inline-end"` prop to the spinner.

Demo: `registry/examples/badge-spinner.tsx`

## Link

Use the `render` prop to render a link as a badge.

Demo: `registry/examples/badge-link.tsx`

## Custom Colors

You can customize the colors of a badge by adding custom classes such as `bg-green-50 dark:bg-green-800` to the `Badge` component.

Demo: `registry/examples/badge-colors.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/badge-rtl.tsx`

## API Reference

### Badge

The `Badge` component displays a badge or a component that looks like a badge.

| Prop        | Type                                                                          | Default     |
| ----------- | ----------------------------------------------------------------------------- | ----------- |
| `variant`   | `"default" \| "secondary" \| "destructive" \| "outline" \| "ghost" \| "link"` | `"default"` |
| `className` | `string`                                                                      | -           |
