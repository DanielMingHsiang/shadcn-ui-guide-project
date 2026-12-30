"use client"

import * as React from "react"
import { ArrowUpIcon } from "lucide-react"

import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from "@/components/ui/input-group"
import { Kbd } from "@/components/ui/kbd"
import { cn } from "@/lib/utils"

/**
 * Styling the field without touching input-group.tsx:
 * - aria-invalid on the textarea → InputGroup draws the destructive border/ring (it styles has-[[data-slot][aria-invalid=true]]).
 * - Grow with content but cap the height: field-sizing comes from Textarea; add max-h-* + overflow-y-auto.
 * - Character counter + keyboard hint as InputGroupText in the block-end addon (tabular-nums so it does not jitter).
 */
const LIMIT = 280

export default function PromptInputLimit() {
  const [text, setText] = React.useState("")
  const formRef = React.useRef<HTMLFormElement>(null)
  const over = text.length > LIMIT
  const counterId = React.useId()

  return (
    <form
      ref={formRef}
      className="mx-auto w-full max-w-lg"
      onSubmit={(event) => {
        event.preventDefault()
        if (!text.trim() || over) return
        setText("")
      }}
    >
      <InputGroup>
        <InputGroupTextarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Describe the change…"
          aria-label="Message"
          aria-invalid={over || undefined}
          aria-describedby={counterId}
          className="max-h-48 min-h-16 overflow-y-auto p-3"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey) {
              event.preventDefault()
              formRef.current?.requestSubmit()
            }
          }}
        />
        <InputGroupAddon align="block-end">
          <InputGroupText className="hidden sm:flex">
            <Kbd>Enter</Kbd> to send, <Kbd>Shift</Kbd>+<Kbd>Enter</Kbd> for a new line
          </InputGroupText>
          <InputGroupText id={counterId} className={cn("ml-auto tabular-nums", over && "text-destructive")}>
            {text.length}/{LIMIT}
          </InputGroupText>
          <InputGroupButton type="submit" size="icon-sm" variant="default" className="rounded-full" aria-label="Send" disabled={!text.trim() || over}>
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
