"use client"

import * as React from "react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Marker, MarkerContent } from "@/components/ui/marker"
import { Message, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import { Spinner } from "@/components/ui/spinner"

/**
 * Pattern: reopen a saved thread at the last meaningful turn and load older history above it.
 * - defaultScrollPosition="last-anchor" opens at the last scrollAnchor row (falls back to "end").
 * - preserveScrollOnPrepend (default true on the viewport) keeps the visible row still while older rows are prepended.
 * - Every direct child of MessageScrollerContent is a MessageScrollerItem, including the "load earlier" row and markers.
 */
type Row = { id: string; role: "user" | "assistant"; text: string }

function makePage(page: number): Row[] {
  return [
    { id: `p${page}-u`, role: "user", text: `Older question from page ${page}.` },
    { id: `p${page}-a`, role: "assistant", text: `Older answer from page ${page}. It explains the trade-offs in detail.` },
  ]
}

const latest: Row[] = [
  { id: "u-latest", role: "user", text: "Summarize what we decided about the cache key." },
  {
    id: "a-latest",
    role: "assistant",
    text: "Use the content hash plus the image width. Drop the timestamp; it made every deploy a cache miss.",
  },
]

export default function SavedTranscriptDemo() {
  const [rows, setRows] = React.useState<Row[]>([...makePage(2), ...makePage(1), ...latest])
  const [nextPage, setNextPage] = React.useState(3)
  const [loading, setLoading] = React.useState(false)

  async function loadEarlier() {
    setLoading(true)
    await new Promise((resolve) => setTimeout(resolve, 600)) // stand-in for a fetch
    setRows((current) => [...makePage(nextPage), ...current])
    setNextPage((page) => page + 1)
    setLoading(false)
  }

  return (
    <div className="h-96 w-full max-w-md rounded-lg border">
      <MessageScrollerProvider defaultScrollPosition="last-anchor">
        <MessageScroller>
          <MessageScrollerViewport>
            <MessageScrollerContent className="p-4">
              <MessageScrollerItem>
                <div className="flex justify-center">
                  <Button variant="ghost" size="sm" disabled={loading || nextPage > 6} onClick={loadEarlier}>
                    {loading && <Spinner data-icon="inline-start" />}
                    {nextPage > 6 ? "Start of conversation" : "Load earlier messages"}
                  </Button>
                </div>
              </MessageScrollerItem>
              {rows.map((row) => (
                <React.Fragment key={row.id}>
                  {row.id === "u-latest" && (
                    <MessageScrollerItem messageId="marker-today">
                      <Marker variant="separator">
                        <MarkerContent>Today</MarkerContent>
                      </Marker>
                    </MessageScrollerItem>
                  )}
                  <MessageScrollerItem messageId={row.id} scrollAnchor={row.role === "user"}>
                    <Message align={row.role === "user" ? "end" : "start"}>
                      <MessageContent>
                        <Bubble align={row.role === "user" ? "end" : "start"} variant={row.role === "user" ? "muted" : "ghost"}>
                          <BubbleContent>{row.text}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                </React.Fragment>
              ))}
            </MessageScrollerContent>
          </MessageScrollerViewport>
          <MessageScrollerButton />
        </MessageScroller>
      </MessageScrollerProvider>
    </div>
  )
}
