"use client"

import * as React from "react"

import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "@/components/ui/combobox"
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field"

/**
 * Controlled single combobox with object items inside a Field.
 * - Items shaped { value, label }: Base UI uses `label` for the input text and `value` for the
 *   hidden form input automatically (no itemToStringLabel / itemToStringValue needed).
 * - onValueChange receives `Country | null` (null when the input is cleared).
 * - FieldLabel htmlFor -> id on ComboboxInput.
 */
type Country = { value: string; label: string; region: string }

const countries: Country[] = [
  { value: "de", label: "Germany", region: "Europe" },
  { value: "fr", label: "France", region: "Europe" },
  { value: "jp", label: "Japan", region: "Asia" },
  { value: "kr", label: "South Korea", region: "Asia" },
  { value: "br", label: "Brazil", region: "South America" },
  { value: "ca", label: "Canada", region: "North America" },
]

export default function ControlledCombobox() {
  const [country, setCountry] = React.useState<Country | null>(countries[2])

  return (
    <Field className="w-full max-w-xs">
      <FieldLabel htmlFor="country">Country</FieldLabel>
      <Combobox
        items={countries}
        value={country}
        onValueChange={setCountry}
        name="country"
        autoHighlight
      >
        <ComboboxInput id="country" placeholder="Search countries…" showClear />
        <ComboboxContent>
          <ComboboxEmpty>No countries found.</ComboboxEmpty>
          <ComboboxList>
            {(item: Country) => (
              <ComboboxItem key={item.value} value={item}>
                {item.label}
                <span className="ml-auto text-xs text-muted-foreground">{item.region}</span>
              </ComboboxItem>
            )}
          </ComboboxList>
        </ComboboxContent>
      </Combobox>
      <FieldDescription>Selected: {country ? `${country.label} (${country.value})` : "none"}</FieldDescription>
    </Field>
  )
}
