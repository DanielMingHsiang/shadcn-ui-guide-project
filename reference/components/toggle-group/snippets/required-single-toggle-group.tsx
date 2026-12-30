"use client"

import * as React from "react"
import { AlignCenterIcon, AlignLeftIcon, AlignRightIcon } from "lucide-react"

import { Field, FieldLabel } from "@/components/ui/field"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"

/**
 * Controlled single-select ToggleGroup that can never become empty.
 * Base UI single mode emits [] when the pressed item is clicked again; `value[0]` is then undefined.
 * Ignore empty arrays so one option always stays selected (segmented-control behavior).
 */
type Align = "left" | "center" | "right"

export default function RequiredSingleToggleGroup() {
  const [align, setAlign] = React.useState<Align>("left")

  return (
    <Field className="w-fit">
      <FieldLabel>Alignment: {align}</FieldLabel>
      <ToggleGroup
        variant="outline"
        spacing={0}
        value={[align]}
        onValueChange={(value) => {
          if (value.length > 0) setAlign(value[0] as Align)
        }}
      >
        <ToggleGroupItem value="left" aria-label="Align left">
          <AlignLeftIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="center" aria-label="Align center">
          <AlignCenterIcon />
        </ToggleGroupItem>
        <ToggleGroupItem value="right" aria-label="Align right">
          <AlignRightIcon />
        </ToggleGroupItem>
      </ToggleGroup>
    </Field>
  )
}
