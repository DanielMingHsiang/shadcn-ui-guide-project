# Dialog

A window overlaid on either the primary window or another dialog window, rendering the content underneath inert.

Demo: `registry/examples/dialog-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add dialog
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/dialog.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
```

```tsx showLineNumbers
<Dialog>
  <DialogTrigger>Open</DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>Are you absolutely sure?</DialogTitle>
      <DialogDescription>
        This action cannot be undone. This will permanently delete your account
        and remove your data from our servers.
      </DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

## Composition

Use the following composition to build a `Dialog`:

```text
Dialog
├── DialogTrigger
└── DialogContent
    ├── DialogHeader
    │   ├── DialogTitle
    │   └── DialogDescription
    └── DialogFooter
```

## Custom Close Button

Replace the default close control with your own button.

Demo: `registry/examples/dialog-close-button.tsx`

## No Close Button

Use `showCloseButton={false}` to hide the close button.

Demo: `registry/examples/dialog-no-close-button.tsx`

## Sticky Footer

Keep actions visible while the content scrolls.

Demo: `registry/examples/dialog-sticky-footer.tsx`

## Scrollable Content

Long content can scroll while the header stays in view.

Demo: `registry/examples/dialog-scrollable-content.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/dialog-rtl.tsx`

## API Reference

See the [Base UI](https://base-ui.com/react/components/dialog#api-reference) documentation for more information.
