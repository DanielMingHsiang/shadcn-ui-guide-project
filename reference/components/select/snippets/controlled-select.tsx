"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/**
 * Controlled Base UI Select.
 * - `items` lets SelectValue show the label (not the raw value) and supplies the placeholder via the null item.
 * - onValueChange receives `string | null`, so the state must allow null.
 * - The null item is kept out of the rendered list here, so the user cannot pick "Select a region".
 */
const items = [
  { label: "Select a region", value: null },
  { label: "Europe (Frankfurt)", value: "eu-central-1" },
  { label: "US East (Virginia)", value: "us-east-1" },
  { label: "Asia Pacific (Tokyo)", value: "ap-northeast-1" },
]

export default function ControlledSelect() {
  const [region, setRegion] = React.useState<string | null>(null)

  return (
    <div className="flex items-center gap-3">
      <Select items={items} value={region} onValueChange={setRegion}>
        <SelectTrigger className="w-56">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {items
              .filter((item) => item.value !== null)
              .map((item) => (
                <SelectItem key={item.value} value={item.value}>
                  {item.label}
                </SelectItem>
              ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Button variant="outline" size="sm" onClick={() => setRegion(null)}>
        Reset
      </Button>
      <span className="text-xs text-muted-foreground">value: {String(region)}</span>
    </div>
  )
}
