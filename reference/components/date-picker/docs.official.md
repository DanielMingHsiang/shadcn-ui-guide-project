# Date Picker

A date picker component with range and presets.

Demo: `registry/examples/date-picker-demo.tsx`

## Installation

The Date Picker is built using a composition of the `<Popover />` and the `<Calendar />` components.

See installation instructions for the [Popover](../popover/docs.official.md) and the [Calendar](../calendar/docs.official.md) components.

## Usage

```tsx showLineNumbers title="components/example-date-picker.tsx"
"use client"

import * as React from "react"
import { cn } from "cn"
import { format } from "date-fns"
import { Calendar as CalendarIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"

export function DatePickerDemo() {
  const [date, setDate] = React.useState<Date>()

  return (
    <Popover>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            data-empty={!date}
            className="justify-start text-left font-normal data-[empty=true]:text-muted-foreground"
          />
        }
      >
        <CalendarIcon />
        {date ? format(date, "PPP") : <span>Pick a date</span>}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0">
        <Calendar mode="single" selected={date} onSelect={setDate} />
      </PopoverContent>
    </Popover>
  )
}
```

See the [React DayPicker](https://react-day-picker.js.org) documentation for more information.

## Composition

A date picker is built from `Popover` and `Calendar` (there is no `DatePicker` root component):

```text
Popover
├── PopoverTrigger
└── PopoverContent
    └── Calendar
```

## Basic

A basic date picker component.

Demo: `registry/examples/date-picker-basic.tsx`

## Range Picker

A date picker component for selecting a range of dates.

Demo: `registry/examples/date-picker-range.tsx`

## Date of Birth

A date picker component for selecting a date of birth. This component includes a dropdown caption layout for date and month selection.

Demo: `registry/examples/date-picker-dob.tsx`

## Input

A date picker component with an input field for selecting a date.

Demo: `registry/examples/date-picker-input.tsx`

## Time Picker

A date picker component with a time input field for selecting a time.

Demo: `registry/examples/date-picker-time.tsx`

## Natural Language Picker

This component uses the `chrono-node` library to parse natural language dates.

Demo: `registry/examples/date-picker-natural-language.tsx`

## RTL

To enable RTL support in shadcn/ui, see the [RTL configuration guide](../../guides/rtl/index.official.md).

Demo: `registry/examples/date-picker-rtl.tsx`
