# Button

Displays a button or a component that looks like a button.

Demo: `registry/examples/button-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add button
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/button.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx
import { Button } from "@/components/ui/button"
```

```tsx
<Button variant="outline">Button</Button>
```

## Cursor

Tailwind v4 [switched](https://tailwindcss.com/docs/upgrade-guide#buttons-use-the-default-cursor) from `cursor: pointer` to `cursor: default` for the button component.

If you want to keep the `cursor: pointer` behavior, add the following code to your CSS file:

You can also enable this during project setup with `npx shadcn@latest init --pointer`.

```css showLineNumbers title="globals.css"
@layer base {
  button:not(:disabled),
  [role="button"]:not(:disabled) {
    cursor: pointer;
  }
}
```

## Size

Use the `size` prop to change the size of the button.

Demo: `registry/examples/button-size.tsx`

## Default

Demo: `registry/examples/button-default.tsx`

## Outline

Demo: `registry/examples/button-outline.tsx`

## Secondary

Demo: `registry/examples/button-secondary.tsx`

## Ghost

Demo: `registry/examples/button-ghost.tsx`

## Destructive

Demo: `registry/examples/button-destructive.tsx`

## Link

Demo: `registry/examples/button-link.tsx`

## Icon

Demo: `registry/examples/button-icon.tsx`

## With Icon

Remember to add the `data-icon="inline-start"` or `data-icon="inline-end"` attribute to the icon for the correct spacing.

Demo: `registry/examples/button-with-icon.tsx`

## Rounded

Use the `rounded-full` class to make the button rounded.

Demo: `registry/examples/button-rounded.tsx`

## Spinner

Render a `<Spinner />` component inside the button to show a loading state. Remember to add the `data-icon="inline-start"` or `data-icon="inline-end"` attribute to the spinner for the correct spacing.

Demo: `registry/examples/button-spinner.tsx`

## Button Group

To create a button group, use the `ButtonGroup` component. See the [Button Group](../button-group/docs.official.md) documentation for more details.

Demo: `registry/examples/button-group-demo.tsx`

## As Link

You can use the `buttonVariants` helper to make a link look like a button.

**Do not use `<Button render={<a />} nativeButton={false} />` for links.** The Base UI `Button` component always applies `role="button"`, which overrides the semantic link role on `<a>` elements. Use `buttonVariants` with a plain `<a>` tag instead.

Demo: `registry/examples/button-render.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/button-rtl.tsx`

## API Reference

### Button

The `Button` component is a wrapper around the `button` element that adds a variety of styles and functionality.

| Prop      | Type                                                                                 | Default     |
| --------- | ------------------------------------------------------------------------------------ | ----------- |
| `variant` | `"default" \| "outline" \| "ghost" \| "destructive" \| "secondary" \| "link"`        | `"default"` |
| `size`    | `"default" \| "xs" \| "sm" \| "lg" \| "icon" \| "icon-xs" \| "icon-sm" \| "icon-lg"` | `"default"` |
