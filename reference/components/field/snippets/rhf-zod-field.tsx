"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Controller, useForm } from "react-hook-form"
import * as z from "zod"

import { Button } from "@/components/ui/button"
import { Field, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const schema = z.object({
  username: z.string().min(3, "At least 3 characters.").max(20, "At most 20 characters."),
  email: z.string().email("Enter a valid email."),
})
type Values = z.infer<typeof schema>

/**
 * react-hook-form + zod: Controller per field; mirror the error state on BOTH Field (data-invalid,
 * styles label/description) and the control (aria-invalid, styles + announces the input).
 */
export function RhfZodForm() {
  const form = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { username: "", email: "" } })

  return (
    <form onSubmit={form.handleSubmit(() => form.reset())} className="w-full max-w-sm">
      <FieldGroup>
        <Controller
          name="username"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="rhf-username">Username</FieldLabel>
              <Input {...field} id="rhf-username" aria-invalid={fieldState.invalid} autoComplete="off" />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Controller
          name="email"
          control={form.control}
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="rhf-email">Email</FieldLabel>
              <Input {...field} id="rhf-email" type="email" aria-invalid={fieldState.invalid} />
              {fieldState.invalid && <FieldError errors={[fieldState.error]} />}
            </Field>
          )}
        />
        <Field orientation="horizontal">
          <Button type="submit">Create account</Button>
          <Button type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
