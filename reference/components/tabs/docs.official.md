# Tabs

A set of layered sections of content—known as tab panels—that are displayed one at a time.

Demo: `registry/examples/tabs-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add tabs
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/tabs.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
```

```tsx showLineNumbers
<Tabs defaultValue="account" className="w-[400px]">
  <TabsList>
    <TabsTrigger value="account">Account</TabsTrigger>
    <TabsTrigger value="password">Password</TabsTrigger>
  </TabsList>
  <TabsContent value="account">Make changes to your account here.</TabsContent>
  <TabsContent value="password">Change your password here.</TabsContent>
</Tabs>
```

## Composition

Use the following composition to build `Tabs`:

```text
Tabs
├── TabsList
│   ├── TabsTrigger
│   └── TabsTrigger
├── TabsContent
└── TabsContent
```

## Line

Use the `variant="line"` prop on `TabsList` for a line style.

Demo: `registry/examples/tabs-line.tsx`

## Vertical

Use `orientation="vertical"` for vertical tabs.

Demo: `registry/examples/tabs-vertical.tsx`

## Disabled

Demo: `registry/examples/tabs-disabled.tsx`

## Icons

Demo: `registry/examples/tabs-icons.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/tabs-rtl.tsx`

## API Reference

See the [Base UI Tabs](https://base-ui.com/react/components/tabs#api-reference) documentation.
