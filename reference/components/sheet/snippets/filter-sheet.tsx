"use client"

import * as React from "react"
import { FilterIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Field, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"

/**
 * Domain wrapper: a typed FilterSheet built on the exported Sheet parts (sheet.tsx untouched).
 * - draft state is copied from `value` on open and only committed on "Apply"
 * - the trigger shows the active-filter count
 * - `side` is passed through; left/right get a wider panel via the same data-[side] variant the ui file uses
 */
type FilterOption = { value: string; label: string }

type FilterSheetProps = {
  title: string
  options: FilterOption[]
  value: string[]
  onValueChange: (value: string[]) => void
  side?: "left" | "right" | "top" | "bottom"
}

export function FilterSheet({ title, options, value, onValueChange, side = "right" }: FilterSheetProps) {
  const [open, setOpen] = React.useState(false)
  const [draft, setDraft] = React.useState<string[]>(value)

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        if (next) setDraft(value)
        setOpen(next)
      }}
    >
      <SheetTrigger render={<Button variant="outline" />}>
        <FilterIcon data-icon="inline-start" />
        Filters
        {value.length > 0 && <Badge variant="secondary">{value.length}</Badge>}
      </SheetTrigger>
      <SheetContent side={side} className="data-[side=left]:sm:max-w-md data-[side=right]:sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{title}</SheetTitle>
          <SheetDescription>Changes apply when you press Apply.</SheetDescription>
        </SheetHeader>
        <div className="min-h-0 flex-1 overflow-y-auto px-4">
          <FieldSet>
            <FieldLegend variant="label">Status</FieldLegend>
            <FieldGroup className="gap-3">
              {options.map((option) => (
                <Field key={option.value} orientation="horizontal">
                  <Checkbox
                    id={`filter-${option.value}`}
                    checked={draft.includes(option.value)}
                    onCheckedChange={(checked) =>
                      setDraft((prev) => (checked ? [...prev, option.value] : prev.filter((v) => v !== option.value)))
                    }
                  />
                  <FieldLabel htmlFor={`filter-${option.value}`} className="font-normal">
                    {option.label}
                  </FieldLabel>
                </Field>
              ))}
            </FieldGroup>
          </FieldSet>
        </div>
        <SheetFooter className="flex-row justify-end border-t">
          <Button variant="ghost" onClick={() => setDraft([])}>
            Reset
          </Button>
          <Button
            onClick={() => {
              onValueChange(draft)
              setOpen(false)
            }}
          >
            Apply
          </Button>
        </SheetFooter>
      </SheetContent>
    </Sheet>
  )
}

// Default export = the rendered demo.
export default function FilterSheetDemo() {
  const [status, setStatus] = React.useState<string[]>(["open"])
  return (
    <div className="flex flex-col items-start gap-2">
      <FilterSheet
        title="Filter issues"
        value={status}
        onValueChange={setStatus}
        options={[
          { value: "open", label: "Open" },
          { value: "in-progress", label: "In progress" },
          { value: "closed", label: "Closed" },
        ]}
      />
      <p className="text-xs text-muted-foreground">Active: {status.join(", ") || "none"}</p>
    </div>
  )
}
