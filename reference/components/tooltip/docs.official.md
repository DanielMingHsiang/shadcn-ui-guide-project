# Tooltip

A popup that displays information related to an element when the element receives keyboard focus or the mouse hovers over it.

Demo: `registry/examples/tooltip-demo.tsx`

## Installation

**Command**

1. Run the following command:

```bash
npx shadcn@latest add tooltip
```

2. Add the `TooltipProvider` to the root of your app.

```tsx title="app/layout.tsx" showLineNumbers {1,7}
import { TooltipProvider } from "@/components/ui/tooltip"

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  )
}
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/tooltip.tsx`

3. Update the import paths to match your project setup.

4. Add the `TooltipProvider` to the root of your app.

```tsx title="app/layout.tsx" showLineNumbers {1,7}
import { TooltipProvider } from "@/components/ui/tooltip"

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <TooltipProvider>{children}</TooltipProvider>
      </body>
    </html>
  )
}
```

## Usage

```tsx showLineNumbers
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip"
```

```tsx showLineNumbers
<Tooltip>
  <TooltipTrigger>Hover</TooltipTrigger>
  <TooltipContent>
    <p>Add to library</p>
  </TooltipContent>
</Tooltip>
```

## Composition

Use the following composition to build a `Tooltip`:

```text
Tooltip
├── TooltipTrigger
└── TooltipContent
```

## Side

Use the `side` prop to change the position of the tooltip.

Demo: `registry/examples/tooltip-sides.tsx`

## With Keyboard Shortcut

Demo: `registry/examples/tooltip-keyboard.tsx`

## Disabled Button

Show a tooltip on a disabled button by wrapping it with a span.

Demo: `registry/examples/tooltip-disabled.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/tooltip-rtl.tsx`

## API Reference

See the [Base UI Tooltip](https://base-ui.com/react/components/tooltip#api-reference) documentation.
