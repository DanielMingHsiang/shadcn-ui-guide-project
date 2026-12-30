"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import { getToolName, isToolUIPart, type UIMessage } from "ai"
import { BrainIcon, WrenchIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"
import { Message, MessageContent } from "@/components/ui/message"
import {
  MessageScroller,
  MessageScrollerButton,
  MessageScrollerContent,
  MessageScrollerItem,
  MessageScrollerProvider,
  MessageScrollerViewport,
} from "@/components/ui/message-scroller"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

/**
 * Domain wrapper: <ChatThread messages status /> renders ANY AI SDK UIMessage[] (text, reasoning, tool parts).
 * It knows nothing about the transport, so it works with the scripted mock and with a real endpoint.
 * Rules applied (.claude/skills/shadcn/rules/chat.md): one Trace per run of step parts; a text part ends the run;
 * a tool row is a TraceLine until output exists; SDK states are mapped to Trace status, never passed through.
 */
type Part = UIMessage["parts"][number]

function ReasoningRow({ text, running }: { text: string; running: boolean }) {
  const [open, setOpen] = React.useState<boolean>()
  return (
    <TraceCollapsible open={open ?? running} onOpenChange={setOpen}>
      <TraceCollapsibleTrigger>
        <TraceLine status={running ? "running" : undefined}>
          <TraceIcon>
            <BrainIcon />
          </TraceIcon>
          <TraceTitle>{running ? "Thinking" : "Thought"}</TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent className="whitespace-pre-wrap">{text}</TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

function ToolRow({ part, streaming }: { part: Part; streaming: boolean }) {
  if (!isToolUIPart(part)) return null
  const name = getToolName(part)
  const line = (status: "running" | "error" | undefined, title: string) => (
    <TraceLine status={status}>
      <TraceIcon>
        <WrenchIcon />
      </TraceIcon>
      <TraceTitle>{title}</TraceTitle>
    </TraceLine>
  )

  if (part.state === "output-available" || part.state === "output-error") {
    const failed = part.state === "output-error"
    return (
      <TraceCollapsible>
        <TraceCollapsibleTrigger>{line(failed ? "error" : undefined, `${failed ? "Failed to run" : "Ran"} ${name}`)}</TraceCollapsibleTrigger>
        <TraceCollapsibleContent>
          <CodeBlock size="sm" variant={failed ? "destructive" : undefined}>
            <CodeBlockContent wrap className="max-h-64">
              {failed ? part.errorText : JSON.stringify(part.output, null, 2)}
            </CodeBlockContent>
          </CodeBlock>
        </TraceCollapsibleContent>
      </TraceCollapsible>
    )
  }
  // No output yet: a plain line (nothing to open). Stopped mid-call = failed.
  return line(streaming ? "running" : "error", `${streaming ? "Running" : "Failed to run"} ${name}`)
}

/** Split parts into runs: consecutive step parts share one Trace; text parts stand alone. */
function AssistantParts({ parts, streaming }: { parts: Part[]; streaming: boolean }) {
  const blocks: React.ReactNode[] = []
  let run: React.ReactNode[] = []
  const flush = () => {
    if (run.length) blocks.push(<Trace key={`trace-${blocks.length}`}>{run}</Trace>)
    run = []
  }
  parts.forEach((part, index) => {
    if (part.type === "text") {
      flush()
      blocks.push(<p key={index} className="whitespace-pre-wrap">{part.text}</p>)
    } else if (part.type === "reasoning") {
      run.push(<ReasoningRow key={index} text={part.text} running={part.state === "streaming"} />)
    } else if (isToolUIPart(part)) {
      run.push(<ToolRow key={index} part={part} streaming={streaming} />)
    }
  })
  flush()
  return <>{blocks}</>
}

export function ChatThread({ messages, status }: { messages: UIMessage[]; status: string }) {
  const busy = status === "submitted" || status === "streaming"
  return (
    <MessageScroller>
      <MessageScrollerViewport>
        <MessageScrollerContent aria-busy={busy} className="gap-6 px-1">
          {messages.map((message) => (
            <MessageScrollerItem key={message.id} messageId={message.id} scrollAnchor={message.role === "user"}>
              {message.role === "user" ? (
                <Message align="end">
                  <MessageContent>
                    <Bubble align="end" variant="muted">
                      <BubbleContent>{message.parts.map((p) => (p.type === "text" ? p.text : "")).join("")}</BubbleContent>
                    </Bubble>
                  </MessageContent>
                </Message>
              ) : (
                <Message>
                  <MessageContent className="gap-3">
                    <AssistantParts parts={message.parts} streaming={busy && message === messages.at(-1)} />
                  </MessageContent>
                </Message>
              )}
            </MessageScrollerItem>
          ))}
        </MessageScrollerContent>
      </MessageScrollerViewport>
      <MessageScrollerButton />
    </MessageScroller>
  )
}

// ---- Demo wiring (offline, scripted) ----
const chat = createChat()
  .user("Is the build green?")
  .assistant(({ writer }) => {
    writer.reasoning("I should run the build instead of guessing.")
    writer.tool("runBuild", { input: { command: "pnpm build" } }).sleep(900).output({ ok: true, pages: 12 })
    writer.text("Yes. The build passes and generated 12 static pages.")
  })
const transport = chat.transport({ delayMs: 20, fallback: "Script finished. Reload to replay." })

export default function ChatThreadDemo() {
  const { messages, sendMessage, status } = useChat({ messages: chat.get(0), transport })
  const next = chat.next(messages)
  return (
    <MessageScrollerProvider autoScroll>
      <div className="flex h-96 w-full max-w-xl flex-col gap-3 rounded-xl border p-4">
        <div className="min-h-0 flex-1">
          <ChatThread messages={messages} status={status} />
        </div>
        <Button disabled={!next || status !== "ready"} onClick={() => next && void sendMessage(next)}>
          {next ? "Send scripted question" : "Done"}
        </Button>
      </div>
    </MessageScrollerProvider>
  )
}
