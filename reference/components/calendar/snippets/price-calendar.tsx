"use client"

import * as React from "react"
import { de } from "react-day-picker/locale"

import { Calendar, CalendarDayButton } from "@/components/ui/calendar"

/**
 * Extending: a custom DayButton that adds content under the day number.
 * - `components` is spread AFTER the shadcn defaults, so your DayButton replaces the one that
 *   forwards `locale` to CalendarDayButton. Pass `locale` again yourself.
 * - Extra <span> children are styled by CalendarDayButton ([&>span]:text-xs opacity-70).
 * - Larger cells via the --cell-size CSS variable.
 */
const prices: Record<number, number> = { 0: 140, 5: 120, 6: 140 }

export default function PriceCalendar() {
  const [date, setDate] = React.useState<Date | undefined>(undefined)
  const locale = de

  return (
    <Calendar
      mode="single"
      selected={date}
      onSelect={setDate}
      locale={locale}
      className="rounded-lg border [--cell-size:--spacing(11)]"
      components={{
        DayButton: ({ children, modifiers, day, ...props }) => (
          <CalendarDayButton locale={locale} day={day} modifiers={modifiers} {...props}>
            {children}
            {!modifiers.outside && !modifiers.disabled && <span>{prices[day.date.getDay()] ?? 100}€</span>}
          </CalendarDayButton>
        ),
      }}
      disabled={{ before: new Date() }}
    />
  )
}
