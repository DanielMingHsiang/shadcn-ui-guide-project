# Toggle Group

A set of two-state buttons that can be toggled on or off.

Demo: `registry/examples/toggle-group-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add toggle-group
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/toggle-group.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
```

```tsx
<ToggleGroup type="single">
  <ToggleGroupItem value="a">A</ToggleGroupItem>
  <ToggleGroupItem value="b">B</ToggleGroupItem>
  <ToggleGroupItem value="c">C</ToggleGroupItem>
</ToggleGroup>
```

## Composition

Use the following composition to build a `ToggleGroup`:

```text
ToggleGroup
├── ToggleGroupItem
└── ToggleGroupItem
```

## Outline

Use `variant="outline"` for an outline style.

Demo: `registry/examples/toggle-group-outline.tsx`

## Size

Use the `size` prop to change the size of the toggle group.

Demo: `registry/examples/toggle-group-sizes.tsx`

## Spacing

Use `spacing` to add spacing between toggle group items.

Demo: `registry/examples/toggle-group-spacing.tsx`

## Vertical

Use `orientation="vertical"` for vertical toggle groups.

Demo: `registry/examples/toggle-group-vertical.tsx`

## Disabled

Demo: `registry/examples/toggle-group-disabled.tsx`

## Custom

A custom toggle group example.

Demo: `registry/examples/toggle-group-font-weight-selector.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/toggle-group-rtl.tsx`

## API Reference

See the [Base UI Toggle Group](https://base-ui.com/react/components/toggle-group#api-reference) documentation.

## Changelog

### 2026-05-17 Default Spacing

Changed the default `spacing` from `0` to `2` so toggle groups render with space between items by default. Use `spacing={0}` for connected items.
