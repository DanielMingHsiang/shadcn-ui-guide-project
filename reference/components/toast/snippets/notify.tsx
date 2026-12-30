"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { toast } from "@/components/ui/toast"

/**
 * Domain wrapper: one place that decides wording, types, timeouts and priority for app notifications.
 * Components call notify.*; nobody calls toast.add with ad-hoc options. In a real app put `notify`
 * in lib/notify.ts and keep components/ui/toast.tsx untouched.
 *
 * Also shows the Base UI replacement for the official form demos, which call sonner's
 * toast("You submitted the following values:", { description: <pre>… }).
 */
export const notify = {
  success(title: string, description?: React.ReactNode) {
    return toast.add({ type: "success", title, description })
  },
  info(title: string, description?: React.ReactNode) {
    return toast.add({ type: "info", title, description })
  },
  error(title: string, error?: unknown) {
    return toast.add({
      type: "error",
      title,
      description: error instanceof Error ? error.message : error ? String(error) : undefined,
      priority: "high",
      timeout: 8000,
    })
  },
  undoable(title: string, onUndo: () => void) {
    const id = toast.add({
      title,
      timeout: 6000,
      actionProps: {
        children: "Undo",
        onClick() {
          onUndo()
          toast.close(id)
        },
      },
    })
    return id
  },
  dismissAll() {
    toast.close() // no id = close every toast
  },
}

export default function NotifyDemo() {
  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const values = Object.fromEntries(new FormData(event.currentTarget))
    notify.info(
      "You submitted the following values:",
      <pre className="mt-1 overflow-x-auto rounded-md bg-muted p-2 text-xs">
        <code>{JSON.stringify(values, null, 2)}</code>
      </pre>
    )
  }

  return (
    <form onSubmit={onSubmit} className="w-full max-w-sm">
      <FieldGroup>
        <Field>
          <FieldLabel htmlFor="notify-name">Project name</FieldLabel>
          <Input id="notify-name" name="name" defaultValue="Acme" />
        </Field>
        <Field orientation="horizontal">
          <Button type="submit">Submit</Button>
          <Button type="button" variant="outline" onClick={() => notify.undoable("Item deleted", () => notify.success("Restored"))}>
            Delete
          </Button>
          <Button type="button" variant="ghost" onClick={() => notify.error("Upload failed", new Error("File too large"))}>
            Fail
          </Button>
        </Field>
      </FieldGroup>
    </form>
  )
}
