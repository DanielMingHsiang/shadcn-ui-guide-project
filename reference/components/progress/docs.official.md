# Progress

Displays an indicator showing the completion progress of a task, typically displayed as a progress bar.

Demo: `registry/examples/progress-demo.tsx`

## Installation

**Command**

```bash
npx shadcn@latest add progress
```

**Manual**

1. Install the following dependencies:

```bash
npm install @base-ui/react
```

2. Copy and paste the following code into your project.

Source: `components/ui/progress.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import { Progress } from "@/components/ui/progress"
```

```tsx showLineNumbers
<Progress value={33} />
```

## Composition

### With label and value

Use `ProgressLabel` and `ProgressValue` to add a label and value display.

```tsx showLineNumbers
import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from "@/components/ui/progress"

;<Progress value={56} className="w-full max-w-sm">
  <ProgressLabel>Upload progress</ProgressLabel>
  <ProgressValue />
</Progress>
```

```text
Progress
├── ProgressLabel
├── ProgressValue
└── ProgressTrack
    └── ProgressIndicator
```

## Label

Use `ProgressLabel` and `ProgressValue` to add a label and value display.

Demo: `registry/examples/progress-label.tsx`

## Controlled

A progress bar that can be controlled by a slider.

Demo: `registry/examples/progress-controlled.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/progress-rtl.tsx`

## API Reference

See the [Base UI Progress](https://base-ui.com/react/components/progress#api-reference) documentation.
