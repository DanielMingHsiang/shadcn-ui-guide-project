import * as React from "react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/**
 * Extending: a domain wrapper that composes Field parts so every text field in the app is consistent.
 * Wrap instead of editing components/ui/field.tsx.
 */
type TextFieldProps = React.ComponentProps<typeof Input> & {
  label: string
  description?: string
  error?: string
}

export function TextField({ id, label, description, error, ...inputProps }: TextFieldProps) {
  const generated = React.useId()
  const inputId = id ?? generated
  return (
    <Field data-invalid={!!error}>
      <FieldLabel htmlFor={inputId}>{label}</FieldLabel>
      <Input id={inputId} aria-invalid={!!error} {...inputProps} />
      {description && !error && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={error ? [{ message: error }] : undefined} />
    </Field>
  )
}

export default function TextFieldUsage() {
  return (
    <div className="grid w-full max-w-sm gap-6">
      <TextField label="Display name" description="Shown on your profile." defaultValue="Ada" />
      <TextField label="Website" defaultValue="not a url" error="Enter a valid URL." />
    </div>
  )
}
