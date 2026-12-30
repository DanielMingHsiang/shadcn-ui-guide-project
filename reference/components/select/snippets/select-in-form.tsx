"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

/**
 * Select inside Field, submitted with a plain <form>:
 * - `name` on Select renders a hidden input, so FormData contains the value.
 * - FieldLabel htmlFor -> id on SelectTrigger (SelectLabel is a GROUP heading, not the field label).
 * - Error state on both levels: data-invalid on Field, aria-invalid on SelectTrigger.
 */
const groups = [
  {
    label: "Engineering",
    items: [
      { label: "Frontend", value: "frontend" },
      { label: "Backend", value: "backend" },
    ],
  },
  {
    label: "Business",
    items: [
      { label: "Sales", value: "sales" },
      { label: "Support", value: "support" },
    ],
  },
]
const allItems = [{ label: "Choose a team", value: null }, ...groups.flatMap((g) => g.items)]

export default function SelectInForm() {
  const [error, setError] = React.useState<string | null>(null)
  const [submitted, setSubmitted] = React.useState<string | null>(null)

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const team = new FormData(event.currentTarget).get("team")
    if (!team) {
      setError("Pick a team.")
      return
    }
    setError(null)
    setSubmitted(String(team))
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-xs">
      <FieldGroup>
        <Field data-invalid={!!error}>
          <FieldLabel htmlFor="team-trigger">Team</FieldLabel>
          <Select name="team" items={allItems} onValueChange={() => setError(null)}>
            <SelectTrigger id="team-trigger" className="w-full" aria-invalid={!!error}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {groups.map((group, index) => (
                <React.Fragment key={group.label}>
                  {index > 0 && <SelectSeparator />}
                  <SelectGroup>
                    <SelectLabel>{group.label}</SelectLabel>
                    {group.items.map((item) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                </React.Fragment>
              ))}
            </SelectContent>
          </Select>
          {error ? (
            <FieldError>{error}</FieldError>
          ) : (
            <FieldDescription>
              {submitted ? `Submitted: ${submitted}` : "Used to route your requests."}
            </FieldDescription>
          )}
        </Field>
        <Field orientation="horizontal">
          <Button type="submit">Save</Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
