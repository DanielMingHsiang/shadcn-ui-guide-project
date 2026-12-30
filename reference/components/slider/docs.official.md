# Slider

An input where the user selects a value from within a given range.

Demo: `registry/examples/slider-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add slider
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/slider.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx
import { Slider } from "@/components/ui/slider"
```

```tsx
<Slider defaultValue={[33]} max={100} step={1} />
```

## Range

Use an array with two values for a range slider.

Demo: `registry/examples/slider-range.tsx`

## Multiple Thumbs

Use an array with multiple values for multiple thumbs.

Demo: `registry/examples/slider-multiple.tsx`

## Vertical

Use `orientation="vertical"` for a vertical slider.

Demo: `registry/examples/slider-vertical.tsx`

## Controlled

Demo: `registry/examples/slider-controlled.tsx`

## Disabled

Use the `disabled` prop to disable the slider.

Demo: `registry/examples/slider-disabled.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/slider-rtl.tsx`

## API Reference

See the [Base UI Slider](https://base-ui.com/react/components/slider#api-reference) documentation.
