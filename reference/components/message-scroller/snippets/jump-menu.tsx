"use client"

import * as React from "react"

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
  useMessageScroller,
  useMessageScrollerVisibility,
} from "@/components/ui/message-scroller"

/**
 * Pattern: drive the transcript from OUTSIDE the scroller frame.
 * The hooks read MessageScrollerProvider, so the outline can sit next to (not inside) MessageScroller.
 * - useMessageScroller().scrollToMessage(id) jumps to a row by its messageId.
 * - useMessageScrollerVisibility().currentAnchorId highlights the turn being read.
 */
type Turn = { id: string; role: "user" | "assistant"; text: string }

const transcript: Turn[] = Array.from({ length: 6 }, (_, i) => [
  { id: `q${i}`, role: "user" as const, text: `Question ${i + 1}: how do I configure step ${i + 1}?` },
  {
    id: `a${i}`,
    role: "assistant" as const,
    text: `Step ${i + 1} lives in config/step-${i + 1}.ts. Export a default object, keep the keys sorted, and restart the dev server so the loader picks it up. `.repeat(3),
  },
]).flat()

function TurnOutline({ turns }: { turns: Turn[] }) {
  const { scrollToMessage } = useMessageScroller()
  const { currentAnchorId } = useMessageScrollerVisibility()

  return (
    <nav aria-label="Conversation outline" className="flex w-40 shrink-0 flex-col gap-1">
      {turns.map((turn) => (
        <Button
          key={turn.id}
          variant={currentAnchorId === turn.id ? "secondary" : "ghost"}
          size="sm"
          aria-current={currentAnchorId === turn.id ? "true" : undefined}
          className="justify-start truncate"
          onClick={() => scrollToMessage(turn.id, { align: "start", behavior: "smooth" })}
        >
          {turn.text}
        </Button>
      ))}
    </nav>
  )
}

export default function JumpMenuDemo() {
  const questions = transcript.filter((turn) => turn.role === "user")

  return (
    <MessageScrollerProvider defaultScrollPosition="start">
      <div className="flex h-96 w-full max-w-2xl gap-4">
        <TurnOutline turns={questions} />
        {/* MessageScroller fills its parent: the parent must have a bounded height. */}
        <div className="min-h-0 flex-1 rounded-lg border">
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent className="p-4">
                {transcript.map((turn) => (
                  <MessageScrollerItem key={turn.id} messageId={turn.id} scrollAnchor={turn.role === "user"}>
                    <Message align={turn.role === "user" ? "end" : "start"}>
                      <MessageContent>
                        <Bubble align={turn.role === "user" ? "end" : "start"} variant={turn.role === "user" ? "muted" : "ghost"}>
                          <BubbleContent>{turn.text}</BubbleContent>
                        </Bubble>
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </div>
      </div>
    </MessageScrollerProvider>
  )
}
