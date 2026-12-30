"use client"

import * as React from "react"
import { FileTextIcon, FileWarningIcon, PaperclipIcon, RefreshCwIcon, XIcon } from "lucide-react"

import {
  Attachment,
  AttachmentAction,
  AttachmentActions,
  AttachmentContent,
  AttachmentDescription,
  AttachmentGroup,
  AttachmentMedia,
  AttachmentTitle,
} from "@/components/ui/attachment"
import { Button } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"

/**
 * Data-driven attachments for a chat composer (the official demos are static markup):
 * real <input type="file">, local object-URL previews for images, a fake upload that walks
 * idle → uploading → done | error, and one FileAttachment wrapper that maps state → media/description.
 */
type UploadState = "idle" | "uploading" | "processing" | "error" | "done"
type Upload = { id: string; file: File; state: UploadState; progress: number; preview?: string }

function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export function FileAttachment({
  upload,
  onRemove,
  onRetry,
}: {
  upload: Upload
  onRemove: () => void
  onRetry: () => void
}) {
  const { file, state, progress, preview } = upload
  const ext = file.name.split(".").pop()?.toUpperCase() ?? "FILE"
  const description =
    state === "uploading"
      ? `Uploading · ${progress}%`
      : state === "error"
        ? "Upload failed. Try again." // keep the reason in text, not only in color
        : `${ext} · ${formatSize(file.size)}`

  return (
    <Attachment state={state} size="sm">
      {preview && state !== "error" ? (
        <AttachmentMedia variant="image">
          <img src={preview} alt="" />
        </AttachmentMedia>
      ) : (
        <AttachmentMedia>
          {state === "uploading" ? <Spinner /> : state === "error" ? <FileWarningIcon /> : <FileTextIcon />}
        </AttachmentMedia>
      )}
      <AttachmentContent>
        <AttachmentTitle>{file.name}</AttachmentTitle>
        <AttachmentDescription>{description}</AttachmentDescription>
      </AttachmentContent>
      <AttachmentActions>
        {state === "error" && (
          <AttachmentAction aria-label={`Retry ${file.name}`} onClick={onRetry}>
            <RefreshCwIcon />
          </AttachmentAction>
        )}
        <AttachmentAction aria-label={`Remove ${file.name}`} onClick={onRemove}>
          <XIcon />
        </AttachmentAction>
      </AttachmentActions>
    </Attachment>
  )
}

export default function ComposerAttachments() {
  const inputRef = React.useRef<HTMLInputElement>(null)
  const [uploads, setUploads] = React.useState<Upload[]>([])

  const patch = (id: string, next: Partial<Upload>) =>
    setUploads((list) => list.map((u) => (u.id === id ? { ...u, ...next } : u)))

  function simulateUpload(id: string) {
    let progress = 0
    patch(id, { state: "uploading", progress })
    const timer = setInterval(() => {
      progress += 20
      if (progress >= 100) {
        clearInterval(timer)
        // ~1 in 4 uploads fail so the error state is visible
        patch(id, Math.random() < 0.25 ? { state: "error" } : { state: "done", progress: 100 })
      } else {
        patch(id, { progress })
      }
    }, 300)
  }

  function addFiles(files: FileList | null) {
    if (!files) return
    const added = Array.from(files).map((file) => ({
      id: `${file.name}-${Date.now()}-${Math.random()}`, // crypto.randomUUID() needs a secure context
      file,
      state: "idle" as const,
      progress: 0,
      preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
    }))
    setUploads((list) => [...list, ...added])
    added.forEach((u) => simulateUpload(u.id))
  }

  function remove(upload: Upload) {
    if (upload.preview) URL.revokeObjectURL(upload.preview) // free the object URL
    setUploads((list) => list.filter((u) => u.id !== upload.id))
  }

  return (
    <div className="flex w-full max-w-md flex-col gap-2">
      {uploads.length > 0 && (
        <AttachmentGroup>
          {uploads.map((u) => (
            <FileAttachment key={u.id} upload={u} onRemove={() => remove(u)} onRetry={() => simulateUpload(u.id)} />
          ))}
        </AttachmentGroup>
      )}
      <input ref={inputRef} type="file" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = "" }} />
      <Button variant="outline" size="sm" className="self-start" onClick={() => inputRef.current?.click()}>
        <PaperclipIcon data-icon="inline-start" />
        Attach files
      </Button>
    </div>
  )
}
