"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"

/**
 * Form in a bottom drawer.
 * - <form> INSIDE DrawerContent (portalled), and it must be the flex column: DrawerContent's
 *   inner container is `flex min-h-0 flex-1 flex-col`, so the form takes over that role.
 * - only the middle region scrolls: flex-1 + overflow-y-auto (official docs: avoid h-full,
 *   it does not resolve in a content-sized drawer).
 * - the vertical drawer caps itself at calc(100dvh - 6rem); no max-h needed.
 * - initialFocus={false}: do not pop the mobile keyboard the moment the drawer opens.
 */
export default function FormInDrawer() {
  const [open, setOpen] = React.useState(false)
  const [sent, setSent] = React.useState(false)

  return (
    <div className="flex flex-col items-start gap-2">
      <Drawer open={open} onOpenChange={setOpen} showSwipeHandle>
        <DrawerTrigger render={<Button variant="outline" />}>Send feedback</DrawerTrigger>
        <DrawerContent initialFocus={false}>
          <form
            className="flex min-h-0 flex-1 flex-col"
            onSubmit={(event) => {
              event.preventDefault()
              setSent(true)
              setOpen(false)
            }}
          >
            <DrawerHeader>
              <DrawerTitle>Send feedback</DrawerTitle>
              <DrawerDescription>We read every message.</DrawerDescription>
            </DrawerHeader>
            <div className="flex-1 overflow-y-auto p-4">
              <FieldGroup>
                <Field>
                  <FieldLabel htmlFor="feedback-email">Email</FieldLabel>
                  <Input id="feedback-email" name="email" type="email" autoComplete="email" />
                </Field>
                <Field>
                  <FieldLabel htmlFor="feedback-message">Message</FieldLabel>
                  <Textarea id="feedback-message" name="message" rows={6} required />
                  <FieldDescription>Do not include passwords or payment details.</FieldDescription>
                </Field>
              </FieldGroup>
            </div>
            <DrawerFooter>
              <Button type="submit">Send</Button>
              <DrawerClose render={<Button variant="outline" type="button" />}>Cancel</DrawerClose>
            </DrawerFooter>
          </form>
        </DrawerContent>
      </Drawer>
      {sent && <p className="text-xs text-muted-foreground">Thanks, feedback sent.</p>}
    </div>
  )
}
