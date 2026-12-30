"use client"

import * as React from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { format } from "date-fns"
import { CalendarIcon } from "lucide-react"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/**
 * react-hook-form + zod (zod 3 API) with a date of birth picker.
 * - captionLayout="dropdown" + startMonth/endMonth for fast year navigation.
 * - Controller maps field.value / field.onChange to selected / onSelect.
 * - fieldState.invalid drives data-invalid (Field) and aria-invalid (trigger).
 */
const schema = z.object({
  dob: z
    .date({ required_error: "Date of birth is required." })
    .max(new Date(), "Date of birth cannot be in the future."),
})
type Values = z.infer<typeof schema>

export default function DatePickerRhf() {
  const [open, setOpen] = React.useState(false)
  const [saved, setSaved] = React.useState<string | null>(null)
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { dob: undefined } })
  const today = new Date()

  return (
    <form
      onSubmit={form.handleSubmit((values) => setSaved(format(values.dob, "yyyy-MM-dd")))}
      className="w-full max-w-xs"
    >
      <FieldGroup>
        <Controller
          name="dob"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="dob">Date of birth</FieldLabel>
              <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger
                  render={
                    <Button
                      id="dob"
                      variant="outline"
                      aria-invalid={fieldState.invalid}
                      onBlur={field.onBlur}
                      className="w-full justify-start font-normal"
                    />
                  }
                >
                  <CalendarIcon data-icon="inline-start" />
                  {field.value ? format(field.value, "PPP") : "Select date"}
                </PopoverTrigger>
                <PopoverContent className="w-auto overflow-hidden p-0" align="start">
                  <Calendar
                    mode="single"
                    captionLayout="dropdown"
                    startMonth={new Date(today.getFullYear() - 100, 0)}
                    endMonth={today}
                    defaultMonth={field.value ?? new Date(today.getFullYear() - 30, 0)}
                    selected={field.value}
                    onSelect={(date) => {
                      field.onChange(date)
                      setOpen(false)
                    }}
                    disabled={{ after: today }}
                  />
                </PopoverContent>
              </Popover>
              {fieldState.invalid ? (
                <FieldError errors={[fieldState.error]} />
              ) : (
                <FieldDescription>{saved ? `Saved: ${saved}` : "Used to verify your age."}</FieldDescription>
              )}
            </Field>
          )}
        />
        <Field orientation="horizontal">
          <Button type="submit">Save</Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
