# Input OTP

Accessible one-time password component with copy-paste functionality.

Demo: `registry/examples/input-otp-demo.tsx`

## About

Input OTP is built on top of [input-otp](https://github.com/guilhermerodz/input-otp) by [@guilherme_rodz](https://twitter.com/guilherme_rodz).

## Installation

**Command**

```bash
npx shadcn@latest add input-otp
```

**Manual**

1. Install the following dependencies:

```bash
npm install input-otp
```

2. Copy and paste the following code into your project.

Source: `components/ui/input-otp.tsx`

3. Update the import paths to match your project setup.

## Usage

```tsx showLineNumbers
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"
```

```tsx showLineNumbers
<InputOTP maxLength={6}>
  <InputOTPGroup>
    <InputOTPSlot index={0} />
    <InputOTPSlot index={1} />
    <InputOTPSlot index={2} />
  </InputOTPGroup>
  <InputOTPSeparator />
  <InputOTPGroup>
    <InputOTPSlot index={3} />
    <InputOTPSlot index={4} />
    <InputOTPSlot index={5} />
  </InputOTPGroup>
</InputOTP>
```

## Composition

Use the following composition to build an `InputOTP`:

```text
InputOTP
├── InputOTPGroup
│   ├── InputOTPSlot
│   ├── InputOTPSlot
│   └── InputOTPSlot
├── InputOTPSeparator
├── InputOTPGroup
│   ├── InputOTPSlot
│   ├── InputOTPSlot
│   └── InputOTPSlot
├── InputOTPSeparator
└── InputOTPGroup
    ├── InputOTPSlot
    └── InputOTPSlot
```

## Pattern

Use the `pattern` prop to define a custom pattern for the OTP input.

```tsx showLineNumbers {1,5}
import { REGEXP_ONLY_DIGITS_AND_CHARS } from "input-otp"

;<InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS_AND_CHARS}>
  ...
</InputOTP>
```

Demo: `registry/examples/input-otp-pattern.tsx`

## Separator

Use the `<InputOTPSeparator />` component to add a separator between input groups.

Demo: `registry/examples/input-otp-separator.tsx`

## Disabled

Use the `disabled` prop to disable the input.

Demo: `registry/examples/input-otp-disabled.tsx`

## Controlled

Use the `value` and `onChange` props to control the input value.

Demo: `registry/examples/input-otp-controlled.tsx`

## Invalid

Use `aria-invalid` on the slots to show an error state.

Demo: `registry/examples/input-otp-invalid.tsx`

## Four Digits

A common pattern for PIN codes. This uses the `pattern={REGEXP_ONLY_DIGITS}` prop.

Demo: `registry/examples/input-otp-four-digits.tsx`

## Alphanumeric

Use `REGEXP_ONLY_DIGITS_AND_CHARS` to accept both letters and numbers.

Demo: `registry/examples/input-otp-alphanumeric.tsx`

## Form

Demo: `registry/examples/input-otp-form.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/input-otp-rtl.tsx`

## API Reference

See the [input-otp](https://input-otp.rodz.dev) documentation for more information.
