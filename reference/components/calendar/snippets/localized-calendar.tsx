"use client"

import * as React from "react"
import { de } from "react-day-picker/locale"

import { Calendar } from "@/components/ui/calendar"

/**
 * Locale, week start, time zone and a month/year dropdown.
 * - `locale` from react-day-picker/locale (date-fns locales + translated DayPicker labels).
 *   The shadcn Calendar forwards it to the month dropdown formatter and CalendarDayButton.
 * - timeZone is read on the client (useEffect) to avoid SSR hydration mismatches.
 * - captionLayout="dropdown" with explicit startMonth/endMonth bounds the year list.
 */
export default function LocalizedCalendar() {
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  const [timeZone, setTimeZone] = React.useState<string | undefined>(undefined)

  React.useEffect(() => {
    setTimeZone(Intl.DateTimeFormat().resolvedOptions().timeZone)
  }, [])

  return (
    <div className="flex flex-col gap-2">
      <Calendar
        mode="single"
        selected={date}
        onSelect={setDate}
        locale={de}
        weekStartsOn={1}
        timeZone={timeZone}
        captionLayout="dropdown"
        startMonth={new Date(2020, 0)}
        endMonth={new Date(2030, 11)}
        className="rounded-lg border"
      />
      <span className="text-xs text-muted-foreground">
        {date ? date.toLocaleDateString("de-DE", { dateStyle: "full" }) : "Kein Datum gewählt"} ({timeZone ?? "…"})
      </span>
    </div>
  )
}
