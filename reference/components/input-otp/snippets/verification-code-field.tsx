"use client"

import * as React from "react"
import { REGEXP_ONLY_DIGITS } from "input-otp"

import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field"
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSeparator,
  InputOTPSlot,
} from "@/components/ui/input-otp"

const LENGTH = 6
const DEMO_CODE = "123456"

/**
 * Digits-only code inside Field with auto-submit on completion and an error state.
 * - onChange receives the string value (not an event).
 * - aria-invalid on InputOTP reaches the hidden <input> (assistive tech);
 *   aria-invalid on each slot drives the red styling.
 */
export default function VerificationCodeField() {
  const [code, setCode] = React.useState("")
  const [status, setStatus] = React.useState<"idle" | "invalid" | "ok">("idle")
  const invalid = status === "invalid"

  function verify(value: string) {
    setStatus(value === DEMO_CODE ? "ok" : "invalid")
  }

  return (
    <Field data-invalid={invalid} className="w-fit">
      <FieldLabel htmlFor="verification-code">Verification code</FieldLabel>
      <InputOTP
        id="verification-code"
        name="code"
        maxLength={LENGTH}
        pattern={REGEXP_ONLY_DIGITS}
        value={code}
        onChange={(value) => {
          setCode(value)
          if (status !== "idle") setStatus("idle")
        }}
        onComplete={verify}
        aria-invalid={invalid}
      >
        <InputOTPGroup>
          {[0, 1, 2].map((i) => (
            <InputOTPSlot key={i} index={i} aria-invalid={invalid} />
          ))}
        </InputOTPGroup>
        <InputOTPSeparator />
        <InputOTPGroup>
          {[3, 4, 5].map((i) => (
            <InputOTPSlot key={i} index={i} aria-invalid={invalid} />
          ))}
        </InputOTPGroup>
      </InputOTP>
      {invalid ? (
        <FieldError>That code is not valid. Try again.</FieldError>
      ) : (
        <FieldDescription>
          {status === "ok" ? "Verified." : `Enter the ${LENGTH}-digit code (demo: ${DEMO_CODE}).`}
        </FieldDescription>
      )}
    </Field>
  )
}
