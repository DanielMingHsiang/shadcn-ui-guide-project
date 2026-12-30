"use client"

import * as React from "react"
import { addDays, differenceInCalendarDays, format, startOfDay } from "date-fns"
import type { DateRange } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Card, CardContent, CardFooter } from "@/components/ui/card"

/**
 * Controlled range selection with booking rules (react-day-picker v10 props):
 * - disabled: past days and already-booked days (Matcher array).
 * - excludeDisabled: a range that would include a disabled day restarts instead.
 * - min / max: range length limits in days.
 * - numberOfMonths={2} shows two months side by side (stacked below md).
 */
export default function BookingRangeCalendar() {
  const today = startOfDay(new Date())
  const booked = [addDays(today, 9), addDays(today, 10)]
  const [range, setRange] = React.useState<DateRange | undefined>({
    from: addDays(today, 2),
    to: addDays(today, 5),
  })

  const nights = range?.from && range.to ? differenceInCalendarDays(range.to, range.from) : 0

  return (
    <Card className="w-fit p-0">
      <CardContent className="p-0">
        <Calendar
          mode="range"
          numberOfMonths={2}
          defaultMonth={range?.from ?? today}
          selected={range}
          onSelect={setRange}
          disabled={[{ before: today }, ...booked]}
          excludeDisabled
          min={1}
          max={14}
          modifiers={{ booked }}
          modifiersClassNames={{ booked: "[&>button]:line-through" }}
        />
      </CardContent>
      <CardFooter className="justify-between gap-4 border-t p-3 text-sm">
        <span>
          {range?.from ? format(range.from, "MMM d") : "Check-in"} –{" "}
          {range?.to ? format(range.to, "MMM d") : "Check-out"}
          {nights > 0 && <span className="text-muted-foreground"> · {nights} nights</span>}
        </span>
        <Button size="sm" variant="outline" onClick={() => setRange(undefined)}>
          Clear
        </Button>
      </CardFooter>
    </Card>
  )
}
