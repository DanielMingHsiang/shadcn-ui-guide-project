# Kbd

Used to display textual user input from keyboard.

Demo: `registry/examples/kbd-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add kbd
```

**Manual**

1. Copy and paste the following code into your project.

Source: `components/ui/kbd.tsx`

2. Update the import paths to match your project setup.

## Usage

```tsx
import { Kbd } from "@/components/ui/kbd"
```

```tsx
<Kbd>Ctrl</Kbd>
```

## Composition

Use the following composition to build `Kbd` and `KbdGroup`:

```text
Kbd
KbdGroup
├── Kbd
└── Kbd
```

## Group

Use the `KbdGroup` component to group keyboard keys together.

Demo: `registry/examples/kbd-group.tsx`

## Button

Use the `Kbd` component inside a `Button` component to display a keyboard key inside a button.

Demo: `registry/examples/kbd-button.tsx`

## Tooltip

You can use the `Kbd` component inside a `Tooltip` component to display a tooltip with a keyboard key.

Demo: `registry/examples/kbd-tooltip.tsx`

## Input Group

You can use the `Kbd` component inside a `InputGroupAddon` component to display a keyboard key inside an input group.

Demo: `registry/examples/kbd-input-group.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/kbd-rtl.tsx`

## API Reference

### Kbd

Use the `Kbd` component to display a keyboard key.

| Prop        | Type     | Default |
| ----------- | -------- | ------- |
| `className` | `string` | ``      |

```tsx
<Kbd>Ctrl</Kbd>
```

### KbdGroup

Use the `KbdGroup` component to group `Kbd` components together.

| Prop        | Type     | Default |
| ----------- | -------- | ------- |
| `className` | `string` | ``      |

```tsx
<KbdGroup>
  <Kbd>Ctrl</Kbd>
  <Kbd>B</Kbd>
</KbdGroup>
```
