"use client"

import * as React from "react"
import { endOfMonth, format, startOfMonth, subDays, subMonths } from "date-fns"
import { CalendarIcon } from "lucide-react"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/**
 * Composition: range picker for a dashboard filter with presets.
 * - Controlled `month` so a preset also moves the visible months.
 * - numberOfMonths={2}; the shadcn Calendar stacks months below the md breakpoint.
 * - Popover stays open while picking a custom range; "Apply" commits it.
 */
function presets(today: Date): { label: string; range: DateRange }[] {
  return [
    { label: "Last 7 days", range: { from: subDays(today, 6), to: today } },
    { label: "Last 30 days", range: { from: subDays(today, 29), to: today } },
    { label: "This month", range: { from: startOfMonth(today), to: today } },
    {
      label: "Last month",
      range: { from: startOfMonth(subMonths(today, 1)), to: endOfMonth(subMonths(today, 1)) },
    },
  ]
}

function label(range: DateRange | undefined) {
  if (!range?.from) return "Pick a range"
  if (!range.to) return format(range.from, "LLL d, y")
  return `${format(range.from, "LLL d, y")} – ${format(range.to, "LLL d, y")}`
}

export default function RangePickerPresets() {
  const today = React.useMemo(() => new Date(), [])
  const [applied, setApplied] = React.useState<DateRange | undefined>(presets(today)[0].range)
  const [draft, setDraft] = React.useState<DateRange | undefined>(applied)
  const [month, setMonth] = React.useState<Date>(subMonths(today, 1))
  const [open, setOpen] = React.useState(false)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setDraft(applied)
      }}
    >
      <PopoverTrigger render={<Button variant="outline" className="justify-start font-normal" />}>
        <CalendarIcon data-icon="inline-start" />
        {label(applied)}
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="start">
        <div className="flex flex-col sm:flex-row">
          <div className="flex flex-row flex-wrap gap-1 border-b p-2 sm:flex-col sm:border-r sm:border-b-0">
            {presets(today).map((preset) => (
              <Button
                key={preset.label}
                variant="ghost"
                size="sm"
                className="justify-start"
                onClick={() => {
                  setDraft(preset.range)
                  if (preset.range.from) setMonth(preset.range.from)
                }}
              >
                {preset.label}
              </Button>
            ))}
          </div>
          <div className="flex flex-col">
            <Calendar
              mode="range"
              numberOfMonths={2}
              month={month}
              onMonthChange={setMonth}
              selected={draft}
              onSelect={setDraft}
              disabled={{ after: today }}
            />
            <div className="flex justify-end gap-2 border-t p-2">
              <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={!draft?.from || !draft.to}
                onClick={() => {
                  setApplied(draft)
                  setOpen(false)
                }}
              >
                Apply
              </Button>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}
