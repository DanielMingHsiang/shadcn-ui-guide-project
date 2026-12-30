"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer"
import { useIsMobile } from "@/hooks/use-mobile"

/**
 * Domain wrapper: Dialog on desktop, bottom Drawer below 768px (useIsMobile from hooks/use-mobile.ts).
 * Reusable version of registry/examples/drawer-dialog.tsx with a single controlled `open` state, so
 * crossing the breakpoint while open keeps it open in the other shell.
 * useIsMobile() returns false until mounted: the first client render is always the Dialog branch.
 */
type ResponsiveModalProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  title: string
  description?: string
  children: React.ReactNode
  footer?: React.ReactNode
}

export function ResponsiveModal({ open, onOpenChange, title, description, children, footer }: ResponsiveModalProps) {
  const isMobile = useIsMobile()

  if (isMobile) {
    return (
      <Drawer open={open} onOpenChange={onOpenChange} showSwipeHandle>
        <DrawerContent>
          <DrawerHeader className="text-left">
            <DrawerTitle>{title}</DrawerTitle>
            {description && <DrawerDescription>{description}</DrawerDescription>}
          </DrawerHeader>
          <div className="flex-1 overflow-y-auto p-4">{children}</div>
          {footer && <DrawerFooter>{footer}</DrawerFooter>}
        </DrawerContent>
      </Drawer>
    )
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        {children}
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </Dialog>
  )
}

// Default export = the rendered demo.
export default function ResponsiveModalDemo() {
  const [open, setOpen] = React.useState(false)
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        Share
      </Button>
      <ResponsiveModal
        open={open}
        onOpenChange={setOpen}
        title="Share project"
        description="Anyone with the link can view."
        footer={<Button onClick={() => setOpen(false)}>Done</Button>}
      >
        <p className="rounded-md bg-muted p-3 font-mono text-xs">/p/acme?share=7f3a</p>
      </ResponsiveModal>
    </>
  )
}
