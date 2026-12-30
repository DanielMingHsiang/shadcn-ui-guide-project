"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { Textarea } from "@/components/ui/textarea"

/**
 * Form in a sheet:
 * - <form> INSIDE SheetContent (the popup is portalled), made the flex column so the body can scroll.
 * - header and footer stay put; only the middle region scrolls (flex-1 min-h-0 overflow-y-auto).
 * - wider than the default: the default width class is data-[side=right]:sm:max-w-sm, so override
 *   with the same variant (a plain sm:max-w-lg loses on specificity).
 */
export default function FormInSheet() {
  const [open, setOpen] = React.useState(false)
  const [error, setError] = React.useState<string | undefined>()

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const title = String(new FormData(event.currentTarget).get("title") ?? "").trim()
    if (!title) {
      setError("Title is required.")
      return
    }
    setError(undefined)
    setOpen(false)
  }

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setError(undefined)
      }}
    >
      <SheetTrigger render={<Button variant="outline" />}>New issue</SheetTrigger>
      <SheetContent className="data-[side=right]:sm:max-w-lg">
        <form onSubmit={onSubmit} className="flex min-h-0 flex-1 flex-col">
          <SheetHeader>
            <SheetTitle>New issue</SheetTitle>
            <SheetDescription>Describe the problem. You can add labels later.</SheetDescription>
          </SheetHeader>
          <div className="min-h-0 flex-1 overflow-y-auto px-4">
            <FieldGroup>
              <Field data-invalid={!!error}>
                <FieldLabel htmlFor="issue-title">Title</FieldLabel>
                <Input id="issue-title" name="title" aria-invalid={!!error} autoComplete="off" />
                <FieldError errors={error ? [{ message: error }] : undefined} />
              </Field>
              <Field>
                <FieldLabel htmlFor="issue-body">Description</FieldLabel>
                <Textarea id="issue-body" name="body" rows={12} />
                <FieldDescription>Markdown is supported.</FieldDescription>
              </Field>
            </FieldGroup>
          </div>
          <SheetFooter className="border-t">
            <Button type="submit">Create issue</Button>
            <SheetClose render={<Button variant="outline" type="button" />}>Cancel</SheetClose>
          </SheetFooter>
        </form>
      </SheetContent>
    </Sheet>
  )
}
