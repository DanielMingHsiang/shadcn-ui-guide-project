"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import type { UIMessage } from "ai"
import { RefreshCcwIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Marker, MarkerContent, MarkerIcon } from "@/components/ui/marker"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"
import { Spinner } from "@/components/ui/spinner"

/**
 * One AI SDK UIMessage → one Message turn, branching on role.
 * - user: Bubble align="end" variant="muted".
 * - assistant: text directly in MessageContent (no bubble) + footer; Retry = regenerate({ messageId }).
 * - empty assistant message while streaming: a Marker with role="status" instead of an empty row.
 * Offline: the scripted transport replays a turn by message id on regenerate. No API key.
 */
const chat = createChat()
  .user("Name a good default for a toast duration.")
  .assistant("About 4 to 5 seconds. Long enough to read one sentence, short enough not to pile up.")
const transport = chat.transport({ delayMs: 30 })

function textOf(message: UIMessage) {
  return message.parts.map((part) => (part.type === "text" ? part.text : "")).join("")
}

export function Turn({
  message,
  streaming,
  onRetry,
}: {
  message: UIMessage
  streaming: boolean
  onRetry?: (messageId: string) => void
}) {
  const text = textOf(message)

  if (message.role === "user") {
    return (
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>{text}</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
    )
  }

  return (
    <Message>
      <MessageContent className="gap-2">
        {text ? (
          <p className="whitespace-pre-wrap">{text}</p>
        ) : (
          <Marker role="status">
            <MarkerIcon>
              <Spinner />
            </MarkerIcon>
            <MarkerContent className="shimmer">Thinking</MarkerContent>
          </Marker>
        )}
        {!streaming && onRetry && (
          <MessageFooter className="px-0">
            <Button variant="ghost" size="icon-sm" aria-label="Retry" onClick={() => onRetry(message.id)}>
              <RefreshCcwIcon />
            </Button>
          </MessageFooter>
        )}
      </MessageContent>
    </Message>
  )
}

export default function AiSdkTurnDemo() {
  const { messages, sendMessage, regenerate, status } = useChat({ messages: chat.get(0), transport })
  const busy = status === "submitted" || status === "streaming"
  const next = chat.next(messages)

  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6 text-sm">
      {messages.map((message) => (
        <Turn
          key={message.id}
          message={message}
          streaming={busy && message === messages.at(-1)}
          onRetry={(messageId) => void regenerate({ messageId })}
        />
      ))}
      {next && (
        <Button className="self-start" disabled={busy} onClick={() => void sendMessage(next)}>
          Ask the scripted question
        </Button>
      )}
    </div>
  )
}
