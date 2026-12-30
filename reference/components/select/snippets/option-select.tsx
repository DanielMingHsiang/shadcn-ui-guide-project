"use client"

import * as React from "react"
import { CircleDashedIcon, CircleCheckIcon, CircleDotIcon } from "lucide-react"

import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/**
 * Extending: a typed domain wrapper. Callers pass options once; the wrapper builds the Base UI
 * `items` array (placeholder = null item) and narrows onValueChange to the option union.
 * Also shows multiple selection with a render-function SelectValue.
 */
type Option<T extends string> = { value: T; label: React.ReactNode }

type OptionSelectProps<T extends string> = {
  options: readonly Option<T>[]
  value: T | null
  onValueChange: (value: T | null) => void
  placeholder: string
  className?: string
  "aria-label"?: string
}

export function OptionSelect<T extends string>({
  options,
  value,
  onValueChange,
  placeholder,
  className,
  ...aria
}: OptionSelectProps<T>) {
  const items = React.useMemo(
    () => [{ label: placeholder, value: null }, ...options],
    [options, placeholder]
  )
  return (
    <Select<T> items={items} value={value} onValueChange={onValueChange}>
      <SelectTrigger className={className} {...aria}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectGroup>
      </SelectContent>
    </Select>
  )
}

type Status = "todo" | "in-progress" | "done"
const statusOptions: readonly Option<Status>[] = [
  { value: "todo", label: <><CircleDashedIcon />Todo</> },
  { value: "in-progress", label: <><CircleDotIcon />In progress</> },
  { value: "done", label: <><CircleCheckIcon />Done</> },
]

const labelOptions = [
  { label: "Bug", value: "bug" },
  { label: "Feature", value: "feature" },
  { label: "Docs", value: "docs" },
]

export default function OptionSelectUsage() {
  const [status, setStatus] = React.useState<Status | null>("todo")
  const [labels, setLabels] = React.useState<string[]>([])

  return (
    <div className="flex flex-wrap items-center gap-3">
      <OptionSelect
        aria-label="Status"
        className="w-40"
        options={statusOptions}
        value={status}
        onValueChange={setStatus}
        placeholder="Set status"
      />
      <Select items={labelOptions} multiple value={labels} onValueChange={setLabels}>
        <SelectTrigger className="w-48" aria-label="Labels">
          <SelectValue>
            {(value: string[]) =>
              value.length === 0
                ? "Add labels"
                : value.length === 1
                  ? labelOptions.find((o) => o.value === value[0])?.label
                  : `${value.length} labels`
            }
          </SelectValue>
        </SelectTrigger>
        <SelectContent>
          <SelectGroup>
            {labelOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  )
}
