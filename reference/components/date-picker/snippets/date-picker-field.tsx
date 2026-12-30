"use client"

import * as React from "react"
import { cn } from "cn"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import type { Matcher } from "react-day-picker"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/**
 * Extending: a reusable DatePicker (there is no DatePicker component in shadcn — it is a composition).
 * - Controlled Popover so the popup closes after a day is picked.
 * - PopoverTrigger renders the Button via `render` (Base UI), with the id for FieldLabel htmlFor.
 * - aria-invalid on the trigger + data-invalid on Field for errors.
 * - defaultMonth={value} opens on the selected month.
 */
type DatePickerProps = {
  id?: string
  value: Date | undefined
  onChange: (value: Date | undefined) => void
  placeholder?: string
  disabled?: Matcher | Matcher[]
  invalid?: boolean
  className?: string
}

export function DatePicker({
  id,
  value,
  onChange,
  placeholder = "Pick a date",
  disabled,
  invalid,
  className,
}: DatePickerProps) {
  const [open, setOpen] = React.useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            variant="outline"
            data-empty={!value}
            aria-invalid={invalid || undefined}
            className={cn("justify-start font-normal data-[empty=true]:text-muted-foreground", className)}
          />
        }
      >
        <CalendarIcon data-icon="inline-start" />
        {value ? format(value, "PPP") : placeholder}
      </PopoverTrigger>
      <PopoverContent className="w-auto overflow-hidden p-0" align="start">
        <Calendar
          mode="single"
          selected={value}
          defaultMonth={value}
          disabled={disabled}
          onSelect={(date) => {
            onChange(date)
            setOpen(false)
          }}
          autoFocus
        />
      </PopoverContent>
    </Popover>
  )
}

export default function DatePickerFieldUsage() {
  const [due, setDue] = React.useState<Date | undefined>(undefined)
  const [touched, setTouched] = React.useState(false)
  const invalid = touched && !due

  return (
    <Field className="w-full max-w-xs" data-invalid={invalid}>
      <FieldLabel htmlFor="due-date">Due date</FieldLabel>
      <DatePicker
        id="due-date"
        value={due}
        onChange={(date) => {
          setDue(date)
          setTouched(true)
        }}
        disabled={{ before: new Date() }}
        invalid={invalid}
        className="w-full"
      />
      {invalid ? <FieldError>Pick a due date.</FieldError> : <FieldDescription>Past dates are disabled.</FieldDescription>}
    </Field>
  )
}
