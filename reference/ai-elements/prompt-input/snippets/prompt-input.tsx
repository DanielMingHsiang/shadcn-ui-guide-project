"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import { ArrowUpIcon, FileTextIcon, PlusIcon, SquareIcon, XIcon } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"

/**
 * Domain wrapper: <PromptInput status onSubmit onStop />.
 * - Keeps real File objects and hands the parent a FileList, which AI SDK sendMessage({ text, files }) accepts.
 * - Enter sends, Shift+Enter newline (requestSubmit keeps the form's onSubmit path).
 * - While the chat is busy the send button becomes Stop.
 * - The hidden file input sits OUTSIDE InputGroup (the addon's click handler focuses the first <input> in the group).
 */
type ChatStatus = "submitted" | "streaming" | "ready" | "error"

export function PromptInput({
  status,
  onSubmit,
  onStop,
  placeholder = "Ask the agent…",
}: {
  status: ChatStatus
  onSubmit: (value: { text: string; files?: FileList }) => void
  onStop?: () => void
  placeholder?: string
}) {
  const [text, setText] = React.useState("")
  const [files, setFiles] = React.useState<File[]>([])
  const formRef = React.useRef<HTMLFormElement>(null)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const busy = status === "submitted" || status === "streaming"
  const canSend = text.trim().length > 0 && !busy

  function toFileList(list: File[]) {
    if (list.length === 0) return undefined
    const transfer = new DataTransfer()
    list.forEach((file) => transfer.items.add(file))
    return transfer.files
  }

  return (
    <form
      ref={formRef}
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSend) return
        onSubmit({ text: text.trim(), files: toFileList(files) })
        setText("")
        setFiles([])
      }}
    >
      <input
        ref={fileRef}
        type="file"
        multiple
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const picked = event.target.files
          if (picked) setFiles((current) => [...current, ...Array.from(picked)])
          event.target.value = "" // allow picking the same file again
        }}
      />
      <InputGroup>
        {files.length > 0 && (
          <InputGroupAddon align="block-start" className="flex-wrap">
            {files.map((file, index) => (
              <Attachment key={`${file.name}-${index}`} size="sm">
                <AttachmentMedia>
                  <FileTextIcon />
                </AttachmentMedia>
                <AttachmentContent>
                  <AttachmentTitle>{file.name}</AttachmentTitle>
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setFiles((current) => current.filter((_, i) => i !== index))}
                  >
                    <XIcon />
                  </AttachmentAction>
                </AttachmentActions>
              </Attachment>
            ))}
          </InputGroupAddon>
        )}
        <InputGroupTextarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={placeholder}
          aria-label="Message"
          className="p-3"
          onKeyDown={(event) => {
            if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
              event.preventDefault()
              formRef.current?.requestSubmit()
            }
          }}
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton
            size="icon-sm"
            variant="outline"
            className="rounded-full"
            aria-label="Attach files"
            onClick={() => fileRef.current?.click()}
          >
            <PlusIcon />
          </InputGroupButton>
          {busy ? (
            <InputGroupButton size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Stop" onClick={onStop}>
              <SquareIcon />
            </InputGroupButton>
          ) : (
            <InputGroupButton type="submit" size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Send" disabled={!canSend}>
              <ArrowUpIcon />
            </InputGroupButton>
          )}
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}

// ---- Demo wiring: offline scripted chat (no API key). With a real backend only the transport changes. ----
const chat = createChat().user("Summarize the attached file.").assistant(
  "This scripted reply streams locally. A real route would receive the file parts with the message."
)
const transport = chat.transport({ delayMs: 40, fallback: "Scripted fallback reply: the demo only knows one turn." })

export default function PromptInputDemo() {
  const { messages, sendMessage, status, stop } = useChat({ messages: chat.get(0), transport })
  const last = messages.at(-1)
  return (
    <div className="mx-auto flex w-full max-w-lg flex-col gap-4 text-sm">
      {last?.role === "assistant" && (
        <p className="whitespace-pre-wrap text-muted-foreground">
          {last.parts.map((part) => (part.type === "text" ? part.text : "")).join("")}
        </p>
      )}
      <PromptInput status={status} onStop={() => void stop()} onSubmit={({ text, files }) => void sendMessage({ text, files })} />
    </div>
  )
}
