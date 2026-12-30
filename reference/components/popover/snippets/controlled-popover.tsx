"use client"

import * as React from "react"
import { Popover as PopoverPrimitive } from "@base-ui/react/popover"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover"

/**
 * components/ui/popover.tsx exports no PopoverClose. Two ways to close from inside:
 * 1. controlled `open` + setOpen(false) after "Apply" (keeps the draft until applied),
 * 2. the Base UI Close part, rendered through the primitive (works inside PopoverContent).
 */
export default function ControlledPopover() {
  const [open, setOpen] = React.useState(false)
  const [limit, setLimit] = React.useState("25")
  const [draft, setDraft] = React.useState(limit)

  return (
    <Popover
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (next) setDraft(limit) // reset the draft every time it opens
      }}
    >
      <PopoverTrigger render={<Button variant="outline" />}>Rows: {limit}</PopoverTrigger>
      <PopoverContent align="start" className="w-64">
        <form
          className="flex flex-col gap-2.5"
          onSubmit={(event) => {
            event.preventDefault()
            setLimit(draft)
            setOpen(false)
          }}
        >
          <PopoverHeader>
            <PopoverTitle>Page size</PopoverTitle>
            <PopoverDescription>Rows shown per page.</PopoverDescription>
          </PopoverHeader>
          <FieldGroup>
            <Field orientation="horizontal">
              <FieldLabel htmlFor="page-size" className="w-1/2">
                Rows
              </FieldLabel>
              <Input id="page-size" type="number" min={5} value={draft} onChange={(e) => setDraft(e.target.value)} />
            </Field>
          </FieldGroup>
          <div className="flex justify-end gap-2">
            <PopoverPrimitive.Close render={<Button variant="ghost" size="sm" type="button" />}>Cancel</PopoverPrimitive.Close>
            <Button size="sm" type="submit">
              Apply
            </Button>
          </div>
        </form>
      </PopoverContent>
    </Popover>
  )
}
