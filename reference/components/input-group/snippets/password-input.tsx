"use client"

import * as React from "react"
import { EyeIcon, EyeOffIcon } from "lucide-react"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/components/ui/input-group"

/**
 * Password field with a working show/hide toggle (official demos only show a static icon).
 * - InputGroup inside Field; the control is InputGroupInput, never Input.
 * - The addon comes AFTER the input in the DOM; align="inline-end" positions it.
 * - InputGroupButton defaults to type="button", so the toggle never submits the form.
 * - aria-invalid on the input also turns the whole group border red (has-[[aria-invalid=true]]).
 */
export default function PasswordInput() {
  const [visible, setVisible] = React.useState(false)
  const [value, setValue] = React.useState("")
  const tooShort = value.length > 0 && value.length < 8

  return (
    <Field data-invalid={tooShort} className="w-full max-w-sm">
      <FieldLabel htmlFor="password">Password</FieldLabel>
      <InputGroup>
        <InputGroupInput
          id="password"
          name="password"
          type={visible ? "text" : "password"}
          autoComplete="current-password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          aria-invalid={tooShort}
        />
        <InputGroupAddon align="inline-end">
          <InputGroupButton
            size="icon-xs"
            aria-label={visible ? "Hide password" : "Show password"}
            aria-pressed={visible}
            onClick={() => setVisible((v) => !v)}
          >
            {visible ? <EyeOffIcon /> : <EyeIcon />}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
      {tooShort ? (
        <FieldError>Use at least 8 characters.</FieldError>
      ) : (
        <FieldDescription>At least 8 characters.</FieldDescription>
      )}
    </Field>
  )
}
