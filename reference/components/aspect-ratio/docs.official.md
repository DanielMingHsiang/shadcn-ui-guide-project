# Aspect Ratio

Displays content within a desired ratio.

Demo: `registry/examples/aspect-ratio-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add aspect-ratio
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/aspect-ratio.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import { AspectRatio } from "@/components/ui/aspect-ratio"
```

```tsx showLineNumbers
<AspectRatio ratio={16 / 9}>
  <Image src="..." alt="Image" className="rounded-md object-cover" />
</AspectRatio>
```

## Square

A square aspect ratio component using the `ratio={1 / 1}` prop. This is useful for displaying images in a square format.

Demo: `registry/examples/aspect-ratio-square.tsx`

## Portrait

A portrait aspect ratio component using the `ratio={9 / 16}` prop. This is useful for displaying images in a portrait format.

Demo: `registry/examples/aspect-ratio-portrait.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/aspect-ratio-rtl.tsx`

## API Reference

### AspectRatio

The `AspectRatio` component displays content within a desired ratio.

| Prop        | Type     | Default | Required |
| ----------- | -------- | ------- | -------- |
| `ratio`     | `number` | -       | Yes      |
| `className` | `string` | -       | No       |

For more information, see the [Base UI documentation](https://base-ui.com/react/components/aspect-ratio#api-reference).
