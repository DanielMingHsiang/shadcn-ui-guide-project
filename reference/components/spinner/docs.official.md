# Spinner

An indicator that can be used to show a loading state.

Demo: `registry/examples/spinner-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add spinner
```

**Manual**

1. Copy and paste the following code into your project.

Source: `components/ui/spinner.tsx`

2. Update the import paths to match your project setup.

## Usage

```tsx
import { Spinner } from "@/components/ui/spinner"
```

```tsx
<Spinner />
```

## Customization

You can replace the default spinner icon with any other icon by editing the `Spinner` component.

Demo: `registry/examples/spinner-custom.tsx`

```tsx showLineNumbers title="components/ui/spinner.tsx"
import { cn } from "cn"
import { LoaderIcon } from "lucide-react"

function Spinner({ className, ...props }: React.ComponentProps<"svg">) {
  return (
    <LoaderIcon
      role="status"
      aria-label="Loading"
      className={cn("size-4 animate-spin", className)}
      {...props}
    />
  )
}

export { Spinner }
```

## Size

Use the `size-*` utility class to change the size of the spinner.

Demo: `registry/examples/spinner-size.tsx`

## Button

Add a spinner to a button to indicate a loading state. Place the `<Spinner />` before the label with `data-icon="inline-start"` for a start position, or after the label with `data-icon="inline-end"` for an end position.

Demo: `registry/examples/spinner-button.tsx`

## Badge

Add a spinner to a badge to indicate a loading state. Place the `<Spinner />` before the label with `data-icon="inline-start"` for a start position, or after the label with `data-icon="inline-end"` for an end position.

Demo: `registry/examples/spinner-badge.tsx`

## Input Group

Demo: `registry/examples/spinner-input-group.tsx`

## Empty

Demo: `registry/examples/spinner-empty.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/spinner-rtl.tsx`
