"use client"

import * as React from "react"
import { TerminalIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import { Message, MessageContent } from "@/components/ui/message"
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
 * Offline approval flow (no backend, no AI SDK). States follow the AI SDK names:
 * approval-requested → approval-responded → output-available | output-denied.
 * With the AI SDK, `respond` is addToolApprovalResponse({ id, approved }) and useChat gets
 * sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithApprovalResponses.
 */
type ApprovalState =
  | { state: "approval-requested" }
  | { state: "approval-responded"; approved: boolean }
  | { state: "output-available"; stdout: string }
  | { state: "output-denied" }

const COMMAND = "rm -rf dist"

export default function ApprovalFlow() {
  const [tool, setTool] = React.useState<ApprovalState>({ state: "approval-requested" })
  const [reply, setReply] = React.useState("")
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])

  React.useEffect(() => () => timers.current.forEach(clearTimeout), [])

  const later = (ms: number, fn: () => void) => {
    timers.current.push(setTimeout(fn, ms))
  }

  function respond(approved: boolean) {
    setTool({ state: "approval-responded", approved })
    later(900, () => {
      setTool(approved ? { state: "output-available", stdout: "removed 42 files" } : { state: "output-denied" })
      setReply(approved ? "Removed the dist folder." : "Okay, I left the dist folder in place.")
    })
  }

  function reset() {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setTool({ state: "approval-requested" })
    setReply("")
  }

  const denied =
    tool.state === "output-denied" || (tool.state === "approval-responded" && !tool.approved)
  const running = tool.state === "approval-responded" && tool.approved

  const line = (
    <TraceLine status={running ? "running" : undefined}>
      <TraceIcon>
        <TerminalIcon />
      </TraceIcon>
      <TraceTitle>
        {denied ? "Denied" : running ? "Running" : "Ran"} {COMMAND}
      </TraceTitle>
    </TraceLine>
  )

  return (
    <div className="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>Clean up the build folder.</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent className="gap-4">
          {tool.state === "approval-requested" ? (
            // The question sits OUTSIDE Trace: it is a prompt, not activity.
            <Item variant="outline" size="sm">
              <ItemMedia variant="icon">
                <TerminalIcon />
              </ItemMedia>
              <ItemContent>
                <ItemTitle>Run {COMMAND}?</ItemTitle>
                <ItemDescription>Deleting the folder cannot be undone.</ItemDescription>
              </ItemContent>
              <ItemActions>
                <Button size="sm" variant="outline" onClick={() => respond(false)}>
                  Deny
                </Button>
                <Button size="sm" onClick={() => respond(true)}>
                  Approve
                </Button>
              </ItemActions>
            </Item>
          ) : (
            // Once answered, the call is a Tool line again.
            <Trace>
              {tool.state === "output-available" ? (
                <TraceCollapsible>
                  <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
                  <TraceCollapsibleContent>
                    <CodeBlock size="sm">
                      <CodeBlockContent wrap className="max-h-64">
                        {tool.stdout}
                      </CodeBlockContent>
                    </CodeBlock>
                  </TraceCollapsibleContent>
                </TraceCollapsible>
              ) : (
                line
              )}
            </Trace>
          )}
          {reply && <p>{reply}</p>}
        </MessageContent>
      </Message>
      {tool.state !== "approval-requested" && (
        <Button variant="outline" size="sm" className="mt-auto self-start" onClick={reset}>
          Reset
        </Button>
      )}
    </div>
  )
}
