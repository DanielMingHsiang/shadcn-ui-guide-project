"use client"

import * as React from "react"
import { ArrowUpIcon, FileTextIcon, PlusIcon, XIcon } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
import { cn } from "@/lib/utils"

/**
 * Extending Prompt Input: drag-and-drop + paste, image previews, and upload state on each chip.
 * - Attachment `state` drives the look ("uploading" shimmers the title); never add a separate spinner.
 * - Image chips use AttachmentMedia variant="image" with an object URL (revoked on remove/unmount).
 * - Upload is simulated with a timeout; replace `upload()` with your own (e.g. presigned URL PUT).
 */
type Item = { id: string; file: File; url?: string; state: "uploading" | "done" | "error" }

async function upload(file: File) {
  await new Promise((resolve) => setTimeout(resolve, 800 + Math.random() * 800))
  if (file.size === 0) throw new Error("Empty file")
}

export default function PromptInputDropzone() {
  const [items, setItems] = React.useState<Item[]>([])
  const [text, setText] = React.useState("")
  const [dragging, setDragging] = React.useState(false)
  const fileRef = React.useRef<HTMLInputElement>(null)
  const itemsRef = React.useRef(items)
  itemsRef.current = items

  React.useEffect(() => () => itemsRef.current.forEach((item) => item.url && URL.revokeObjectURL(item.url)), [])

  function add(files: Iterable<File>) {
    for (const file of files) {
      const item: Item = {
        id: crypto.randomUUID(),
        file,
        url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
        state: "uploading",
      }
      setItems((current) => [...current, item])
      upload(file).then(
        () => setItems((current) => current.map((i) => (i.id === item.id ? { ...i, state: "done" } : i))),
        () => setItems((current) => current.map((i) => (i.id === item.id ? { ...i, state: "error" } : i)))
      )
    }
  }

  function remove(item: Item) {
    if (item.url) URL.revokeObjectURL(item.url)
    setItems((current) => current.filter((i) => i.id !== item.id))
  }

  const uploading = items.some((item) => item.state === "uploading")
  const canSend = text.trim().length > 0 && !uploading

  return (
    <form
      className="mx-auto w-full max-w-lg"
      onSubmit={(event) => {
        event.preventDefault()
        if (!canSend) return
        setText("")
        setItems([])
      }}
      onDragOver={(event) => {
        event.preventDefault()
        setDragging(true)
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        add(Array.from(event.dataTransfer.files))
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
          if (event.target.files) add(Array.from(event.target.files))
          event.target.value = ""
        }}
      />
      <InputGroup className={cn(dragging && "border-primary border-dashed")}>
        {items.length > 0 && (
          <InputGroupAddon align="block-start" className="flex-wrap">
            {items.map((item) => (
              <Attachment key={item.id} size="sm" state={item.state}>
                {item.url ? (
                  <AttachmentMedia variant="image">
                    <img src={item.url} alt="" />
                  </AttachmentMedia>
                ) : (
                  <AttachmentMedia>
                    <FileTextIcon />
                  </AttachmentMedia>
                )}
                <AttachmentContent>
                  <AttachmentTitle>{item.file.name}</AttachmentTitle>
                  {item.state === "error" && <AttachmentDescription>Upload failed</AttachmentDescription>}
                </AttachmentContent>
                <AttachmentActions>
                  <AttachmentAction aria-label={`Remove ${item.file.name}`} onClick={() => remove(item)}>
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
          onPaste={(event) => {
            const pasted = Array.from(event.clipboardData.files)
            if (pasted.length > 0) {
              event.preventDefault()
              add(pasted)
            }
          }}
          placeholder="Drop or paste files, then ask…"
          aria-label="Message"
          className="p-3"
        />
        <InputGroupAddon align="block-end">
          <InputGroupButton size="icon-sm" variant="outline" className="rounded-full" aria-label="Attach files" onClick={() => fileRef.current?.click()}>
            <PlusIcon />
          </InputGroupButton>
          <InputGroupButton type="submit" size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Send" disabled={!canSend}>
            <ArrowUpIcon />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>
    </form>
  )
}
