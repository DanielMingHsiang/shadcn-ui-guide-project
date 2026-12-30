"use client"

import * as React from "react"

import {
  Combobox,
  ComboboxChip,
  ComboboxChips,
  ComboboxChipsInput,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxItem,
  ComboboxList,
  ComboboxValue,
  useComboboxAnchor,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/**
 * Extending: a reusable multi-select with chips.
 * - useComboboxAnchor() + `anchor` on ComboboxContent positions the popup under the whole chips box.
 * - Value is a string[]; `name` submits one hidden input per value.
 * - aria-invalid on ComboboxChipsInput turns the chips box red (has-aria-invalid on ComboboxChips).
 */
type MultiComboboxProps = {
  id?: string
  options: readonly string[]
  value: string[]
  onValueChange: (value: string[]) => void
  placeholder?: string
  name?: string
  invalid?: boolean
}

export function MultiCombobox({ id, options, value, onValueChange, placeholder, name, invalid }: MultiComboboxProps) {
  const anchor = useComboboxAnchor()
  return (
    <Combobox multiple autoHighlight items={options} value={value} onValueChange={onValueChange} name={name}>
      <ComboboxChips ref={anchor} className="w-full">
        <ComboboxValue>
          {(values: string[]) => (
            <React.Fragment>
              {values.map((v) => (
                <ComboboxChip key={v}>{v}</ComboboxChip>
              ))}
              <ComboboxChipsInput
                id={id}
                aria-invalid={invalid || undefined}
                placeholder={values.length === 0 ? placeholder : undefined}
              />
            </React.Fragment>
          )}
        </ComboboxValue>
      </ComboboxChips>
      <ComboboxContent anchor={anchor}>
        <ComboboxEmpty>No matches.</ComboboxEmpty>
        <ComboboxList>
          {(item: string) => (
            <ComboboxItem key={item} value={item}>
              {item}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  )
}

const skills = ["React", "TypeScript", "Node.js", "Rust", "Go", "PostgreSQL", "GraphQL"] as const

export default function MultiComboboxUsage() {
  const [value, setValue] = React.useState<string[]>(["React"])
  const invalid = value.length > 3

  return (
    <Field className="w-full max-w-sm" data-invalid={invalid}>
      <FieldLabel htmlFor="skills">Skills</FieldLabel>
      <MultiCombobox
        id="skills"
        name="skills"
        options={skills}
        value={value}
        onValueChange={setValue}
        placeholder="Add skills"
        invalid={invalid}
      />
      <FieldDescription>{invalid ? "Pick at most 3." : `${value.length} selected`}</FieldDescription>
    </Field>
  )
}
