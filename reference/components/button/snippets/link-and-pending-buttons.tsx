"use client"

import * as React from "react"
import Link from "next/link" // Vite: use your router's <Link> (e.g. react-router) or a plain <a>
import { ArrowRightIcon, SaveIcon } from "lucide-react"

import { Button, buttonVariants } from "@/components/ui/button"
import { Spinner } from "@/components/ui/spinner"
import { cn } from "@/lib/utils"

/**
 * Two things the official demos do not combine:
 * 1. Navigation: a real link styled as a button (buttonVariants on next/link). Keeps link semantics;
 *    <Button render={<a />} nativeButton={false}> would add role="button".
 * 2. A submit button with a pending state. Base UI Button defaults to type="button",
 *    so a submit button MUST say type="submit".
 */
export function PendingButton({
  pending,
  children,
  icon,
  disabled,
  ...props
}: React.ComponentProps<typeof Button> & { pending?: boolean; icon?: React.ReactNode }) {
  return (
    <Button {...props} disabled={pending || disabled} aria-busy={pending || undefined}>
      {pending ? <Spinner data-icon="inline-start" /> : icon}
      {children}
    </Button>
  )
}

export default function LinkAndPendingButtons() {
  const [pending, setPending] = React.useState(false)

  return (
    <form
      className="flex flex-wrap items-center gap-2"
      onSubmit={(event) => {
        event.preventDefault()
        setPending(true)
        setTimeout(() => setPending(false), 1200)
      }}
    >
      <PendingButton type="submit" pending={pending} icon={<SaveIcon data-icon="inline-start" />}>
        {pending ? "Saving…" : "Save"}
      </PendingButton>
      <Button type="button" variant="outline" disabled={pending}>
        Cancel
      </Button>
      <Link href="/docs" className={cn(buttonVariants({ variant: "link" }), "px-0")}>
        Read the docs
        <ArrowRightIcon data-icon="inline-end" />
      </Link>
    </form>
  )
}
