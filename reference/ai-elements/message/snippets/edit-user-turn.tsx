"use client"

import * as React from "react"
import { ArrowUpIcon, PencilIcon, XIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupText, InputGroupTextarea } from "@/components/ui/input-group"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"

/**
 * "Edit on the person's turn puts the text back in the field" (official Message page → Actions).
 * Editing a turn discards everything after it, then resends. Plain React state here;
 * with useChat, call setMessages(messages.slice(0, index)) and then sendMessage({ text }).
 */
type Turn = { id: string; role: "user" | "assistant"; text: string }

const initial: Turn[] = [
  { id: "u1", role: "user", text: "Add a dark mode toogle." },
  { id: "a1", role: "assistant", text: "Added a ModeToggle to the header." },
]

export default function EditUserTurnDemo() {
  const [turns, setTurns] = React.useState(initial)
  const [draft, setDraft] = React.useState("")
  const [editing, setEditing] = React.useState<string | null>(null)
  const fieldRef = React.useRef<HTMLTextAreaElement>(null)

  function startEdit(turn: Turn) {
    setEditing(turn.id)
    setDraft(turn.text)
    fieldRef.current?.focus()
  }

  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const text = draft.trim()
    if (!text) return
    setTurns((current) => {
      const cut = editing ? current.findIndex((t) => t.id === editing) : current.length
      const kept = current.slice(0, cut)
      return [...kept, { id: crypto.randomUUID(), role: "user", text }, { id: crypto.randomUUID(), role: "assistant", text: `(reply to "${text}")` }]
    })
    setEditing(null)
    setDraft("")
  }

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 text-sm">
      {turns.map((turn) =>
        turn.role === "user" ? (
          <Message key={turn.id} align="end">
            <MessageContent className="gap-2">
              <Bubble align="end" variant="muted">
                <BubbleContent>{turn.text}</BubbleContent>
              </Bubble>
              <MessageFooter>
                <Button variant="ghost" size="icon-sm" aria-label="Edit" onClick={() => startEdit(turn)}>
                  <PencilIcon />
                </Button>
              </MessageFooter>
            </MessageContent>
          </Message>
        ) : (
          <Message key={turn.id}>
            <MessageContent>
              <p>{turn.text}</p>
            </MessageContent>
          </Message>
        )
      )}
      <form onSubmit={submit}>
        <InputGroup>
          {editing && (
            <InputGroupAddon align="block-start">
              <InputGroupText>Editing a message. Later turns will be replaced.</InputGroupText>
              <InputGroupButton
                size="icon-xs"
                className="ml-auto"
                aria-label="Cancel edit"
                onClick={() => {
                  setEditing(null)
                  setDraft("")
                }}
              >
                <XIcon />
              </InputGroupButton>
            </InputGroupAddon>
          )}
          <InputGroupTextarea
            ref={fieldRef}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            placeholder="Message…"
            aria-label="Message"
            className="p-3"
          />
          <InputGroupAddon align="block-end">
            <InputGroupButton type="submit" size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Send" disabled={!draft.trim()}>
              <ArrowUpIcon />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      </form>
    </div>
  )
}
