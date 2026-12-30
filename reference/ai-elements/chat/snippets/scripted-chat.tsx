"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import type { UIMessage } from "ai"
import { ArrowUpIcon, MessageCircleDashedIcon, RotateCwIcon, SquareIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { InputGroup, InputGroupAddon, InputGroupButton, InputGroupTextarea } from "@/components/ui/input-group"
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
 * Complete chat that runs OFFLINE: no model, no API route, no API key.
 * createChat() scripts the conversation; chat.transport() is an AI SDK ChatTransport that streams it
 * through the real useChat lifecycle (submitted → streaming → ready, stop() aborts).
 * To go live, replace `transport` with `new DefaultChatTransport({ api: "/api/chat" })` (see real-endpoint-chat.tsx).
 */
const chat = createChat()
  .user("What does MessageScroller do?")
  .sleep(400)
  .assistant(
    "It keeps your place while the reply streams. Your question settles near the top, the answer grows below it, and if you scroll up it stops following until you press the jump button."
  )
  .user("Do I need an API key for this demo?")
  .sleep(400)
  .assistant("No. This conversation is scripted with @shadcn/helpers/ai-sdk and streams locally.")

// Module scope: create once, not on every render.
const transport = chat.transport({ delayMs: 25, fallback: "This demo only knows two questions. Press reset." })
const suggestions = ["What does MessageScroller do?", "Do I need an API key for this demo?"]

function textOf(message: UIMessage) {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")
}

export default function ScriptedChat() {
  const { messages, sendMessage, setMessages, status, stop } = useChat({ messages: chat.get(0), transport })
  const [text, setText] = React.useState("")
  const formRef = React.useRef<HTMLFormElement>(null)
  const busy = status === "submitted" || status === "streaming"

  function send(value: string) {
    const trimmed = value.trim()
    if (!trimmed || busy) return
    // The scripted transport finds the reply by message id, then by role + text of the latest message
    // (reference/guides/helpers/ai-sdk.official.md → Transport). A real transport just sends the text.
    void sendMessage({ text: trimmed })
    setText("")
  }

  return (
    <MessageScrollerProvider autoScroll>
      <div className="flex h-[32rem] w-full max-w-xl flex-col gap-3 rounded-xl border p-4">
        <div className="flex items-center justify-between">
          <span className="font-medium">Assistant</span>
          <Button variant="ghost" size="icon-sm" aria-label="Reset conversation" disabled={busy} onClick={() => setMessages([])}>
            <RotateCwIcon />
          </Button>
        </div>

        <div className="min-h-0 flex-1">
          {messages.length === 0 ? (
            <Empty className="h-full">
              <EmptyHeader>
                <EmptyMedia variant="icon">
                  <MessageCircleDashedIcon />
                </EmptyMedia>
                <EmptyTitle>Ask anything</EmptyTitle>
                <EmptyDescription>Pick a suggestion or type a question.</EmptyDescription>
              </EmptyHeader>
            </Empty>
          ) : (
            <MessageScroller>
              <MessageScrollerViewport>
                <MessageScrollerContent aria-busy={busy} className="gap-4 px-1">
                  {messages.map((message) => (
                    <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === "user"}>
                      {message.role === "user" ? (
                        <Message align="end">
                          <MessageContent>
                            <Bubble align="end" variant="muted">
                              <BubbleContent>{textOf(message)}</BubbleContent>
                            </Bubble>
                          </MessageContent>
                        </Message>
                      ) : (
                        <Message>
                          <MessageContent>
                            <p className="whitespace-pre-wrap">{textOf(message)}</p>
                          </MessageContent>
                        </Message>
                      )}
                    </MessageScrollerItem>
                  ))}
                </MessageScrollerContent>
              </MessageScrollerViewport>
              <MessageScrollerButton />
            </MessageScroller>
          )}
        </div>

        {/* Suggestion row (AI Elements Suggestion = a Button that sends its label). */}
        <div className="flex scroll-fade-x scrollbar-none gap-2 overflow-x-auto overscroll-x-contain">
          {suggestions.map((suggestion) => (
            <Button key={suggestion} variant="outline" size="sm" className="shrink-0" disabled={busy} onClick={() => send(suggestion)}>
              {suggestion}
            </Button>
          ))}
        </div>

        <form
          ref={formRef}
          onSubmit={(event) => {
            event.preventDefault()
            send(text)
          }}
        >
          <InputGroup>
            <InputGroupTextarea
              value={text}
              onChange={(event) => setText(event.target.value)}
              placeholder="Ask the assistant…"
              aria-label="Message"
              className="p-3"
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault()
                  formRef.current?.requestSubmit()
                }
              }}
            />
            <InputGroupAddon align="block-end">
              {busy ? (
                <InputGroupButton size="icon-sm" variant="default" className="ml-auto rounded-full" aria-label="Stop" onClick={() => void stop()}>
                  <SquareIcon />
                </InputGroupButton>
              ) : (
                <InputGroupButton
                  type="submit"
                  size="icon-sm"
                  variant="default"
                  className="ml-auto rounded-full"
                  aria-label="Send"
                  disabled={!text.trim()}
                >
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
