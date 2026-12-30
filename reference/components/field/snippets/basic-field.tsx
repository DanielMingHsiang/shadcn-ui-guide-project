import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/** Every form starts here: FieldGroup stacks fields, Field ties label + control + help text together. */
export function BasicFields() {
  return (
    <FieldGroup className="w-full max-w-sm">
      <Field>
        <FieldLabel htmlFor="basic-email">Email</FieldLabel>
        <Input id="basic-email" type="email" placeholder="you@example.com" />
        <FieldDescription>We never share your email.</FieldDescription>
      </Field>
      <Field orientation="horizontal">
        <FieldLabel htmlFor="basic-code" className="w-24 shrink-0">
          Invite code
        </FieldLabel>
        <Input id="basic-code" placeholder="ABC-123" />
      </Field>
    </FieldGroup>
  )
}
