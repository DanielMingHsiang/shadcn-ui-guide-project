# Input Group

Add addons, buttons, and helper content to inputs.

import { IconInfoCircle } from "@tabler/icons-react"

Demo: `registry/examples/input-group-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add input-group
```

**Manual**

1. Copy and paste the following code into your project.

Source: `components/ui/input-group.tsx`

2. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group"
```

```tsx showLineNumbers
<InputGroup>
  <InputGroupInput placeholder="Search..." />
  <InputGroupAddon>
    <SearchIcon />
  </InputGroupAddon>
</InputGroup>
```

## Composition

Use the following composition to build an `InputGroup`:

```text
InputGroup
├── InputGroupInput or InputGroupTextarea
├── InputGroupAddon
├── InputGroupButton
└── InputGroupText
```

## Align

Use the `align` prop on `InputGroupAddon` to position the addon relative to the input.

> **Note:** For proper focus management, `InputGroupAddon` should always be placed after
> `InputGroupInput` or `InputGroupTextarea` in the DOM. Use the `align` prop to
> visually position the addon.

### inline-start

Use `align="inline-start"` to position the addon at the start of the input. This is the default.

Demo: `registry/examples/input-group-inline-start.tsx`

### inline-end

Use `align="inline-end"` to position the addon at the end of the input.

Demo: `registry/examples/input-group-inline-end.tsx`

### block-start

Use `align="block-start"` to position the addon above the input.

Demo: `registry/examples/input-group-block-start.tsx`

### block-end

Use `align="block-end"` to position the addon below the input.

Demo: `registry/examples/input-group-block-end.tsx`

## Icon

Demo: `registry/examples/input-group-icon.tsx`

## Text

Demo: `registry/examples/input-group-text.tsx`

## Button

Demo: `registry/examples/input-group-button.tsx`

## Kbd

Demo: `registry/examples/input-group-kbd.tsx`

## Dropdown

Demo: `registry/examples/input-group-dropdown.tsx`

## Spinner

Demo: `registry/examples/input-group-spinner.tsx`

## Textarea

Demo: `registry/examples/input-group-textarea.tsx`

## Custom Input

Add the `data-slot="input-group-control"` attribute to your custom input for automatic focus state handling.

Here's an example of a custom resizable textarea from a third-party library.

Demo: `registry/examples/input-group-custom.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/input-group-rtl.tsx`

## API Reference

### InputGroup

The main component that wraps inputs and addons.

| Prop        | Type     | Default |
| ----------- | -------- | ------- |
| `className` | `string` |         |

```tsx
<InputGroup>
  <InputGroupInput />
  <InputGroupAddon />
</InputGroup>
```

### InputGroupAddon

Displays icons, text, buttons, or other content alongside inputs.

> **Note:** } title="Focus Navigation">
> For proper focus navigation, the `InputGroupAddon` component should be placed
> after the input. Set the `align` prop to position the addon.

| Prop        | Type                                                             | Default          |
| ----------- | ---------------------------------------------------------------- | ---------------- |
| `align`     | `"inline-start" \| "inline-end" \| "block-start" \| "block-end"` | `"inline-start"` |
| `className` | `string`                                                         |                  |

```tsx
<InputGroupAddon align="inline-end">
  <SearchIcon />
</InputGroupAddon>
```

**For `<InputGroupInput />`, use the `inline-start` or `inline-end` alignment. For `<InputGroupTextarea />`, use the `block-start` or `block-end` alignment.**

The `InputGroupAddon` component can have multiple `InputGroupButton` components and icons.

```tsx
<InputGroupAddon>
  <InputGroupButton>Button</InputGroupButton>
  <InputGroupButton>Button</InputGroupButton>
</InputGroupAddon>
```

### InputGroupButton

Displays buttons within input groups.

| Prop        | Type                                                                          | Default   |
| ----------- | ----------------------------------------------------------------------------- | --------- |
| `size`      | `"xs" \| "icon-xs" \| "sm" \| "icon-sm"`                                      | `"xs"`    |
| `variant`   | `"default" \| "destructive" \| "outline" \| "secondary" \| "ghost" \| "link"` | `"ghost"` |
| `className` | `string`                                                                      |           |

```tsx
<InputGroupButton>Button</InputGroupButton>
<InputGroupButton size="icon-xs" aria-label="Copy">
  <CopyIcon />
</InputGroupButton>
```

### InputGroupInput

Replacement for `<Input />` when building input groups. This component has the input group styles pre-applied and uses the unified `data-slot="input-group-control"` for focus state handling.

| Prop        | Type     | Default |
| ----------- | -------- | ------- |
| `className` | `string` |         |

All other props are passed through to the underlying `<Input />` component.

```tsx
<InputGroup>
  <InputGroupInput placeholder="Enter text..." />
  <InputGroupAddon>
    <SearchIcon />
  </InputGroupAddon>
</InputGroup>
```

### InputGroupTextarea

Replacement for `<Textarea />` when building input groups. This component has the textarea group styles pre-applied and uses the unified `data-slot="input-group-control"` for focus state handling.

| Prop        | Type     | Default |
| ----------- | -------- | ------- |
| `className` | `string` |         |

All other props are passed through to the underlying `<Textarea />` component.

```tsx
<InputGroup>
  <InputGroupTextarea placeholder="Enter message..." />
  <InputGroupAddon align="block-end">
    <InputGroupButton>Send</InputGroupButton>
  </InputGroupAddon>
</InputGroup>
```
