"use client"

import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import type { UIMessage } from "ai"

import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"
import { Progress } from "@/components/ui/progress"

/**
 * Context read from message metadata (what the official demo hard-codes).
 * Offline: createChat scripts the turns and attaches `usage` the way
 * `messageMetadata` on `toUIMessageStreamResponse` would on the server.
 * The transport sends metadata with the finish chunk, so the meter updates
 * when each reply ends.
 */
type Usage = { inputTokens?: number; outputTokens?: number }
type ChatMessage = UIMessage<{ usage?: Usage }>

// The AI SDK does not send the window size: set it from the model you call.
const CONTEXT_LIMIT = 128_000

const chat = createChat<ChatMessage>()
  .user("Summarize the release notes.")
  .assistant("Three fixes and one new hook.", {
    metadata: { usage: { inputTokens: 18_400, outputTokens: 620 } },
  })
  .user("Now draft the changelog entry.")
  .assistant("Drafted the entry under 2.4.0.", {
    metadata: { usage: { inputTokens: 41_900, outputTokens: 1_480 } },
  })

const [firstUser, firstReply] = chat.get(2)
const transport = chat.transport({ delayMs: 20 })

function formatTokens(value: number) {
  return value < 1000
    ? String(value)
    : `${(value / 1000).toFixed(1).replace(/\.0$/, "")}k`
}

function getUsage(messages: ChatMessage[]) {
  // inputTokens of the latest turn already include the whole history,
  // so read the last assistant message; do not sum across turns.
  const last = messages.findLast((message) => message.role === "assistant")
  const usage = last?.metadata?.usage
  const input = usage?.inputTokens ?? 0
  const output = usage?.outputTokens ?? 0
  const used = input + output

  return {
    input,
    output,
    used,
    percent: Math.min(100, Math.round((used / CONTEXT_LIMIT) * 100)),
  }
}

export function ContextMeter({ messages }: { messages: ChatMessage[] }) {
  const { input, output, used, percent } = getUsage(messages)

  return (
    <HoverCard>
      <HoverCardTrigger
        delay={10}
        closeDelay={100}
        render={<Button variant="outline" size="sm" />}
      >
        {percent}% context
      </HoverCardTrigger>
      <HoverCardContent className="flex w-64 flex-col gap-3">
        <div className="flex items-center justify-between gap-3 text-sm">
          <span className="font-medium">Context</span>
          <span className="text-muted-foreground tabular-nums">
            {formatTokens(used)} / {formatTokens(CONTEXT_LIMIT)}
          </span>
        </div>
        <Progress
          value={percent}
          aria-label="Context used"
          className={
            percent >= 90 ? "**:data-[slot=progress-indicator]:bg-destructive" : undefined
          }
        />
        <div className="flex flex-col gap-1 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Input</span>
            <span className="tabular-nums">{formatTokens(input)}</span>
          </div>
          <div className="flex justify-between gap-3">
            <span className="text-muted-foreground">Output</span>
            <span className="tabular-nums">{formatTokens(output)}</span>
          </div>
        </div>
      </HoverCardContent>
    </HoverCard>
  )
}

export default function ContextFromMetadata() {
  const { messages, sendMessage, status } = useChat<ChatMessage>({
    messages: [firstUser, firstReply],
    transport,
  })
  const next = chat.next(messages)
  const busy = status === "submitted" || status === "streaming"

  return (
    <div className="flex w-full max-w-sm items-center justify-between gap-3 py-6 text-sm">
      <ContextMeter messages={messages} />
      {!busy && next && (
        <Button variant="ghost" size="sm" onClick={() => sendMessage(next)}>
          Send next turn
        </Button>
      )}
    </div>
  )
}
