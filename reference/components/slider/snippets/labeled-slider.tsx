"use client"

import * as React from "react"

import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"
import { Slider } from "@/components/ui/slider"

/**
 * Labelled, controlled single-thumb slider inside Field.
 * - Keep the value an ARRAY: the installed wrapper counts thumbs from Array.isArray(value),
 *   and falls back to two thumbs ([min, max]) for a scalar.
 * - Slider renders a div (role="group"), so htmlFor cannot label it; aria-labelledby on the
 *   Slider is forwarded by Base UI to the thumb's range input.
 * - onValueChange fires while dragging; onValueCommitted fires once on release.
 */
export default function LabeledSlider() {
  const labelId = React.useId()
  const [volume, setVolume] = React.useState<number[]>([40])
  const [saved, setSaved] = React.useState<number | null>(null)

  return (
    <Field className="w-full max-w-xs">
      <div className="flex items-center justify-between">
        <FieldLabel id={labelId}>Volume</FieldLabel>
        <span className="text-sm text-muted-foreground tabular-nums">
          {volume[0]}%
        </span>
      </div>
      <Slider
        aria-labelledby={labelId}
        value={volume}
        onValueChange={(next) => setVolume(next as number[])}
        onValueCommitted={(next) => setSaved((next as number[])[0])}
        max={100}
        step={5}
        name="volume"
      />
      <FieldDescription>
        {saved === null ? "Drag to adjust." : `Saved at ${saved}%.`}
      </FieldDescription>
    </Field>
  )
}
