"use client"

import * as React from "react"
import { ArrowDownIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Message, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
  useMessageScrollerScrollable,
} from "@/components/ui/message-scroller"

/**
 * Styling + streaming without any AI dependency:
 * - autoScroll follows the growing reply only while the reader is at the live edge.
 * - aria-busy on the content holds live-region announcements until the row is complete.
 * - MessageScrollerButton with custom children + Button variant/size (it renders a Button by default).
 * - useMessageScrollerScrollable() for sibling UI; `end` is true when content is hidden below.
 */
const words =
  "Streaming text grows the last row. The scroller follows it while you stay at the bottom, and lets go the moment you scroll up, select text, or use the keyboard. Scroll up now and watch the button appear. ".repeat(4).split(" ")

type Row = { id: string; role: "user" | "assistant"; text: string }

function BelowIndicator({ streaming }: { streaming: boolean }) {
  const { end } = useMessageScrollerScrollable()
  if (!end || !streaming) return null
  return <p className="text-center text-xs text-muted-foreground shimmer">Reply still streaming below</p>
}

export default function StreamingCustomButtonDemo() {
  const [rows, setRows] = React.useState<Row[]>([])
  const [streaming, setStreaming] = React.useState(false)

  function ask() {
    const turn = rows.length / 2
    const replyId = `a${turn}`
    setRows((current) => [
      ...current,
      { id: `u${turn}`, role: "user", text: "Explain how following works." },
      { id: replyId, role: "assistant", text: "" },
    ])
    setStreaming(true)
    let index = 0
    const timer = setInterval(() => {
      index += 1
      setRows((current) =>
        current.map((row) => (row.id === replyId ? { ...row, text: words.slice(0, index).join(" ") } : row))
      )
      if (index >= words.length) {
        clearInterval(timer)
        setStreaming(false)
      }
    }, 40)
  }

  return (
    <MessageScrollerProvider autoScroll>
      <div className="flex h-96 w-full max-w-md flex-col gap-2 rounded-lg border p-2">
        <div className="min-h-0 flex-1">
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent aria-busy={streaming} className="p-2">
                {rows.map((row) => (
                  <MessageScrollerItem key={row.id} messageId={row.id} scrollAnchor={row.role === "user"}>
                    <Message align={row.role === "user" ? "end" : "start"}>
                      <MessageContent>
                        <Bubble align={row.role === "user" ? "end" : "start"} variant={row.role === "user" ? "muted" : "ghost"}>
                          <BubbleContent>{row.text || "…"}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            {/* Pill-shaped "Jump to latest": keep the positioning classes from the ui file, only change the look. */}
            <MessageScrollerButton variant="outline" size="sm" className="rounded-full shadow-sm">
              <ArrowDownIcon data-icon="inline-start" />
              Jump to latest
            </MessageScrollerButton>
          </MessageScroller>
        </div>
        <BelowIndicator streaming={streaming} />
        <Button disabled={streaming} onClick={ask}>
          Ask
        </Button>
      </div>
    </MessageScrollerProvider>
  )
}
