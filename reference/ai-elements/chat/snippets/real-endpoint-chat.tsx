"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { DefaultChatTransport, type UIMessage } from "ai"
import { ArrowUpIcon, RefreshCcwIcon, SquareIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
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

/**
 * Same UI as the scripted chat, but the transport POSTs to a real route handler.
 * The ONLY change from the offline demo is the transport line; the thread/prompt code is identical.
 * Needs app/api/chat/route.ts (see the AI-GUIDE, "Swapping in a real endpoint"). In this offline
 * reference repo there is no such route, so sending shows the error row + Retry; that is expected.
 */
const transport = new DefaultChatTransport({ api: "/api/chat" })

function textOf(message: UIMessage) {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")
}

export default function RealEndpointChat() {
  const { messages, sendMessage, regenerate, status, stop, error } = useChat({ transport })
  const [text, setText] = React.useState("")
  const busy = status === "submitted" || status === "streaming"

  return (
    <MessageScrollerProvider autoScroll>
      <div className="flex h-[28rem] w-full max-w-xl flex-col gap-3 rounded-xl border p-4">
        <div className="min-h-0 flex-1">
          <MessageScroller>
            <MessageScrollerViewport>
              <MessageScrollerContent aria-busy={busy} className="gap-4 px-1">
                {messages.map((message) => (
                  <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === "user"}>
                    <Message align={message.role === "user" ? "end" : "start"}>
                      <MessageContent>
                        {message.role === "user" ? (
                          <Bubble align="end" variant="muted">
                            <BubbleContent>{textOf(message)}</BubbleContent>
                          </Bubble>
                        ) : (
                          <p className="whitespace-pre-wrap">{textOf(message)}</p>
                        )}
                      </MessageContent>
                    </Message>
                  </MessageScrollerItem>
                ))}
                {status === "error" && (
                  <MessageScrollerItem>
                    <Marker role="status" className="text-destructive">
                      <MarkerContent>{error?.message ?? "Something went wrong."}</MarkerContent>
                      <Button variant="outline" size="sm" className="ms-auto" onClick={() => void regenerate()}>
                        <RefreshCcwIcon data-icon="inline-start" />
                        Retry
                      </Button>
                    </Marker>
                  </MessageScrollerItem>
                )}
              </MessageScrollerContent>
            </MessageScrollerViewport>
            <MessageScrollerButton />
          </MessageScroller>
        </div>
        <form
          onSubmit={(event) => {
            event.preventDefault()
            if (!text.trim() || busy) return
            // body is merged into the POST JSON next to `messages` (read it in the route handler).
            void sendMessage({ text: text.trim() }, { body: { model: "default" } })
            setText("")
          }}
        >
          <InputGroup>
            <InputGroupTextarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Message the model…"
              aria-label="Message"
              className="p-3"
            />
            <InputGroupAddon align="block-end">
              {busy ? (
                <InputGroupButton size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Stop" onClick={() => void stop()}>
                  <SquareIcon />
                </InputGroupButton>
              ) : (
                <InputGroupButton type="submit" size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Send" disabled={!text.trim()}>
                  <ArrowUpIcon />
                </InputGroupButton>
              )}
            </InputGroupAddon>
          </InputGroup>
        </form>
      </div>
    </MessageScrollerProvider>
  )
}
