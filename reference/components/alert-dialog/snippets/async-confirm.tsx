"use client"

import * as React from "react"
import { Trash2Icon } from "lucide-react"

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogMedia,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

/**
 * AlertDialogAction is a plain Button: it does NOT close the dialog.
 * Control `open`, close after the async work succeeds, and refuse to close while pending
 * (Escape would otherwise close it mid-request; outside press is already disabled for alert dialogs).
 */
export default function AsyncConfirm() {
  const [open, setOpen] = React.useState(false)
  const [pending, setPending] = React.useState(false)
  const [deleted, setDeleted] = React.useState(false)

  async function onConfirm() {
    setPending(true)
    try {
      await new Promise((resolve) => setTimeout(resolve, 800)) // replace with your mutation
      setDeleted(true)
      setOpen(false)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <AlertDialog open={open} onOpenChange={(next) => !pending && setOpen(next)}>
        <AlertDialogTrigger render={<Button variant="destructive" />}>Delete project</AlertDialogTrigger>
        <AlertDialogContent size="sm">
          <AlertDialogHeader>
            <AlertDialogMedia className="bg-destructive/10 text-destructive dark:bg-destructive/20">
              <Trash2Icon />
            </AlertDialogMedia>
            <AlertDialogTitle>Delete project?</AlertDialogTitle>
            <AlertDialogDescription>All deployments and logs are removed. This cannot be undone.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={pending}>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" disabled={pending} onClick={onConfirm}>
              {pending ? "Deleting…" : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      {deleted && <p className="text-xs text-muted-foreground">Project deleted.</p>}
    </div>
  )
}
