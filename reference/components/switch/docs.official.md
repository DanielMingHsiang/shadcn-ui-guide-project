# Switch

A control that allows the user to toggle between checked and not checked.

Demo: `registry/examples/switch-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add switch
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/switch.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx
import { Switch } from "@/components/ui/switch"
```

```tsx
<Switch />
```

## Description

Demo: `registry/examples/switch-description.tsx`

## Choice Card

Card-style selection where `FieldLabel` wraps the entire `Field` for a clickable card pattern.

Demo: `registry/examples/switch-choice-card.tsx`

## Disabled

Add the `disabled` prop to the `Switch` component to disable the switch. Add the `data-disabled` prop to the `Field` component for styling.

Demo: `registry/examples/switch-disabled.tsx`

## Invalid

Add the `aria-invalid` prop to the `Switch` component to indicate an invalid state. Add the `data-invalid` prop to the `Field` component for styling.

Demo: `registry/examples/switch-invalid.tsx`

## Size

Use the `size` prop to change the size of the switch.

Demo: `registry/examples/switch-sizes.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/switch-rtl.tsx`

## API Reference

See the [Base UI Switch](https://base-ui.com/react/components/switch#api-reference) documentation.
