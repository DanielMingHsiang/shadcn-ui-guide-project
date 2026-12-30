"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"

/**
 * Form inside a dialog: the <form> lives INSIDE DialogContent (the popup is portalled, so a form
 * wrapped around <Dialog> would not contain the inputs in the DOM). Close only on successful submit.
 * The shadcn Button is Base UI and defaults to type="button", so the submit button needs type="submit".
 */
export function FormInDialog() {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | undefined>()
  const [saved, setSaved] = React.useState<string | null>(null)

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const name = String(new FormData(event.currentTarget).get("name") ?? "").trim()
    if (name.length < 2) {
      setError("Name must be at least 2 characters.")
      return
    }
    setError(undefined)
    setSaved(name)
    setOpen(false)
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Dialog
        open={open}
        onOpenChange={(next) => {
          setOpen(next)
          if (!next) setError(undefined)
        }}
      >
        <DialogTrigger render={<Button variant="outline" />}>Rename project</DialogTrigger>
        <DialogContent>
          <form onSubmit={onSubmit} className="grid gap-4">
            <DialogHeader>
              <DialogTitle>Rename project</DialogTitle>
              <DialogDescription>Shown in the sidebar and in shared links.</DialogDescription>
            </DialogHeader>
            <FieldGroup>
              <Field data-invalid={!!error}>
                <FieldLabel htmlFor="project-name">Name</FieldLabel>
                <Input id="project-name" name="name" defaultValue="Acme" aria-invalid={!!error} autoComplete="off" />
                <FieldDescription>At least 2 characters.</FieldDescription>
                <FieldError errors={error ? [{ message: error }] : undefined} />
              </Field>
            </FieldGroup>
            <DialogFooter>
              <DialogClose render={<Button variant="outline" />}>Cancel</DialogClose>
              <Button type="submit">Save</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      {saved && <p className="text-xs text-muted-foreground">Saved: {saved}</p>}
    </div>
  )
}
