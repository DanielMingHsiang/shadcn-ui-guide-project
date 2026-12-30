"use client"

import * as React from "react"
import { ArrowDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"

/**
 * Programmatic scrolling. A ref on ScrollArea points at the Base UI Root, NOT the scrolling
 * element; the wrapper does not expose the Viewport, so query it by its data-slot.
 * Follows new lines while the user is at the bottom; shows "Jump to latest" otherwise.
 * (For chat transcripts use MessageScroller instead.)
 */
export default function LogViewer() {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const [lines, setLines] = React.useState<string[]>(() =>
    Array.from({ length: 20 }, (_, i) => `[boot] step ${i + 1} ok`)
  )
  const [atBottom, setAtBottom] = React.useState(true)

  const viewport = () =>
    rootRef.current?.querySelector<HTMLElement>('[data-slot="scroll-area-viewport"]') ?? null

  const scrollToBottom = React.useCallback((behavior: ScrollBehavior = "smooth") => {
    const el = viewport()
    el?.scrollTo({ top: el.scrollHeight, behavior })
  }, [])

  // Track whether the user is at the bottom (scroll events do not bubble to the root).
  React.useEffect(() => {
    const el = viewport()
    if (!el) return
    const onScroll = () =>
      setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 8)
    el.addEventListener("scroll", onScroll, { passive: true })
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  // Simulated stream.
  React.useEffect(() => {
    const id = window.setInterval(() => {
      setLines((prev) => [...prev, `[job] tick ${prev.length + 1}`])
    }, 1500)
    return () => window.clearInterval(id)
  }, [])

  React.useEffect(() => {
    if (atBottom) scrollToBottom("auto")
  }, [lines, atBottom, scrollToBottom])

  return (
    <div className="relative w-full max-w-md">
      <ScrollArea ref={rootRef} className="h-64 rounded-md border bg-muted/30">
        <pre className="p-3 font-mono text-xs leading-5">{lines.join("\n")}</pre>
      </ScrollArea>
      {!atBottom && (
        <Button
          size="sm"
          variant="secondary"
          className="absolute right-4 bottom-3"
          onClick={() => scrollToBottom()}
        >
          <ArrowDownIcon data-icon="inline-start" />
          Jump to latest
        </Button>
      )}
    </div>
  )
}
