---
component: input-otp
category: Form
primitive: none
related: [field, input, card, button]
authored: true
---

# Input OTP — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/input-otp.tsx`

## 1. When to use

Use **InputOTP** for fixed-length codes: email/SMS verification, 2FA, PINs. It wraps the `input-otp` npm package (v1.5.0 here, not Base UI): one real hidden `<input>` handles typing, paste and autofill, and the visible `InputOTPSlot` boxes render from its context.

Composition (`docs.official.md`): `InputOTP` › `InputOTPGroup` › `InputOTPSlot index={n}`, with `InputOTPSeparator` between groups. Put it in a `Field` with a `FieldLabel`.

| Need | Use instead |
|---|---|
| Free-length text, or a code that users paste as one string (API key, coupon) | Input |
| Password | Input or InputGroup with `type="password"` (`reference/components/input-group/snippets/password-input.tsx`) |
| Numeric value with steppers | Input with `type="number"` |

Official demos: `registry/examples/input-otp-demo.tsx`, `-pattern.tsx` (`REGEXP_ONLY_DIGITS_AND_CHARS`), `-separator.tsx`, `-disabled.tsx`, `-controlled.tsx`, `-invalid.tsx`, `-four-digits.tsx` (PIN, `REGEXP_ONLY_DIGITS`), `-alphanumeric.tsx`, `-form.tsx` (card with Field, resend button, large slots).

Snippet: `snippets/verification-code-field.tsx` — digits-only code in a Field, `onComplete` auto-verify, invalid state on both the input and the slots.

## 4. Styling & customization

- **Slot count = `maxLength`.** Render exactly `maxLength` slots with indexes `0…maxLength-1`; grouping into `InputOTPGroup`s and separators is purely visual.
- **Two class props:** `className` goes to the hidden `<input>`; `containerClassName` goes to the visible wrapper (`flex items-center`, dimmed via `has-disabled:opacity-50`).
- **Slot size:** slots are `size-8 text-sm`. Resize from the group: `className="*:data-[slot=input-otp-slot]:h-12 *:data-[slot=input-otp-slot]:w-11 *:data-[slot=input-otp-slot]:text-xl"` (official `input-otp-form.tsx`).
- **Spacing between groups:** `InputOTPSeparator className="mx-2"`, or give the container a gap via `containerClassName="gap-2"`.
- **Active slot:** `data-active="true"` adds the ring; the blinking caret uses `animate-caret-blink`, which comes from `tw-animate-css` (imported in this repo's `app/globals.css`).
- **Invalid:** `aria-invalid` on each `InputOTPSlot` styles the slot border, and `InputOTPGroup` adds a destructive ring when it `has-aria-invalid` (official `input-otp-invalid.tsx`).
- **Allowed characters:** `pattern` with the package's exports `REGEXP_ONLY_DIGITS`, `REGEXP_ONLY_CHARS`, `REGEXP_ONLY_DIGITS_AND_CHARS`, or your own regex source string. Normalize pasted text with `pasteTransformer` (e.g. strip spaces or dashes).
- **Tokens:** `--input`, `--ring`, `--destructive`, `--foreground` (caret) (`reference/theming/tokens.md`).
- **RTL:** `components/ui-rtl/input-otp.tsx` (`registry/examples/input-otp-rtl.tsx`).

## 7. Pitfalls

- **`onChange={(e) => setValue(e.target.value)}`.** Symptom: TypeScript error or `undefined`. Cause: `onChange` receives the new string, not an event (input-otp types). Fix: `onChange={setValue}`.
- **Letters accepted in a numeric code.** Cause: there is no default `pattern`; the package only defaults to a numeric keyboard (`inputMode` numeric) and `autoComplete` one-time-code. Fix: `pattern={REGEXP_ONLY_DIGITS}` imported from `input-otp`.
- **Missing slots or a slot that never fills.** Cause: slot count/indexes do not match `maxLength`. Fix: one slot per index.
- **Invalid styling with no announcement (or vice versa).** Cause: slots are visual `div`s; the hidden input is what assistive tech reads. Fix: `aria-invalid` on `InputOTP` (forwarded to the hidden input) and on each slot, plus `data-invalid` on Field.
- **Label does not focus the code.** Fix: `FieldLabel htmlFor` equals the `id` passed to `InputOTP` (it lands on the hidden input; official `input-otp-form.tsx`).
- **Value missing from form submission.** Fix: give `InputOTP` a `name`; with react-hook-form use a `Controller` and pass `field.value` / `field.onChange` (both are strings).
- **Auto-submit logic in `onChange`.** Symptom: verification runs on every keystroke or needs a length check. Fix: `onComplete`, which input-otp calls when the value grows to `maxLength`.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/input-otp.json` (ships only `components/ui/input-otp.tsx`); add `field.json` for the label. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `input-otp` (1.5.0 in this repo's `package.json`), `lucide-react` (separator icon), `cn`. No `@base-ui/react` needed for this item.
- [ ] Tokens `--input`, `--ring`, `--destructive`, `--foreground` exist in the target CSS (`reference/theming/tokens.md`), and the global CSS imports `tw-animate-css` (provides `animate-caret-blink`).
- [ ] No provider required. The ui file starts with `"use client"` (Next.js); Vite ignores it.
- [ ] An existing customized `components/ui/input-otp.tsx` was not overwritten (diff first; `reference/target-project-snippet.md`).
