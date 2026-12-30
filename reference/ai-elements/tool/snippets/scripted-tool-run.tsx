"use client"

import * as React from "react"
import { TerminalIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { CodeBlock, CodeBlockContent } from "@/components/ui/code-block"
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
 * Offline, no backend: a timer script drives tool states the way a streaming chat would.
 * Shows input → running → output / error, and what "Stop" does to a call that never finished.
 */
type Call =
  | { id: string; command: string; state: "input-available" }
  | { id: string; command: string; state: "output-available"; stdout: string }
  | { id: string; command: string; state: "output-error"; errorText: string }

type Step =
  | { at: number; add: { id: string; command: string } }
  | { at: number; finish: string; stdout?: string; errorText?: string }
  | { at: number; text: string }

const SCRIPT: Step[] = [
  { at: 300, add: { id: "a", command: "node --version" } },
  { at: 1200, finish: "a", stdout: "v24.18.0" },
  { at: 1400, add: { id: "b", command: "npm --version" } },
  { at: 2300, finish: "b", stdout: "11.6.2" },
  { at: 2500, add: { id: "c", command: "pnpm --version" } },
  { at: 3400, finish: "c", errorText: "command not found: pnpm" },
  { at: 3700, text: "Node 24 and npm 11 are installed. pnpm is not." },
]

function useScriptedRun() {
  const [calls, setCalls] = React.useState<Call[]>([])
  const [answer, setAnswer] = React.useState("")
  const [streaming, setStreaming] = React.useState(false)
  const timers = React.useRef<ReturnType<typeof setTimeout>[]>([])

  const stop = React.useCallback(() => {
    timers.current.forEach(clearTimeout)
    timers.current = []
    setStreaming(false)
  }, [])

  const start = React.useCallback(() => {
    stop()
    setCalls([])
    setAnswer("")
    setStreaming(true)
    for (const step of SCRIPT) {
      timers.current.push(
        setTimeout(() => {
          if ("add" in step) {
            setCalls((c) => [...c, { ...step.add, state: "input-available" }])
          } else if ("finish" in step) {
            setCalls((c) =>
              c.map((call) =>
                call.id !== step.finish
                  ? call
                  : step.errorText
                    ? { ...call, state: "output-error", errorText: step.errorText }
                    : { ...call, state: "output-available", stdout: step.stdout ?? "" }
              )
            )
          } else {
            setAnswer(step.text)
            setStreaming(false)
          }
        }, step.at)
      )
    }
  }, [stop])

  React.useEffect(() => stop, [stop])
  return { calls, answer, streaming, start, stop }
}

function CommandRow({ call, streaming }: { call: Call; streaming: boolean }) {
  if (call.state === "input-available") {
    // No output yet: a plain line. If the chat stopped, it will never finish.
    return (
      <TraceLine status={streaming ? "running" : "error"}>
        <TraceIcon>
          <TerminalIcon />
        </TraceIcon>
        <TraceTitle>
          {streaming ? "Running" : "Failed to run"} {call.command}
        </TraceTitle>
      </TraceLine>
    )
  }

  const failed = call.state === "output-error"
  return (
    // Uncontrolled. defaultOpen only applies on mount, so it opens errors in a finished
    // (saved) transcript, not rows that appear mid-stream (same as tool-demo.tsx).
    <TraceCollapsible defaultOpen={streaming ? undefined : failed}>
      <TraceCollapsibleTrigger>
        <TraceLine status={failed ? "error" : undefined}>
          <TraceIcon>
            <TerminalIcon />
          </TraceIcon>
          <TraceTitle>
            {failed ? "Failed to run" : "Ran"} {call.command}
          </TraceTitle>
        </TraceLine>
      </TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" variant={failed ? "destructive" : "default"}>
          <CodeBlockContent wrap className="max-h-64">
            {failed ? call.errorText : call.stdout}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

export default function ScriptedToolRun() {
  const { calls, answer, streaming, start, stop } = useScriptedRun()

  React.useEffect(() => {
    start()
  }, [start])

  return (
    <div className="flex min-h-72 w-full max-w-sm flex-col gap-4 py-6 text-sm">
      <Message align="end">
        <MessageContent>
          <Bubble align="end" variant="muted">
            <BubbleContent>Which package managers are installed?</BubbleContent>
          </Bubble>
        </MessageContent>
      </Message>
      <Message>
        <MessageContent className="gap-4">
          {calls.length > 0 && (
            <Trace>
              {calls.map((call) => (
                <CommandRow key={call.id} call={call} streaming={streaming} />
              ))}
            </Trace>
          )}
          {answer && <p>{answer}</p>}
        </MessageContent>
      </Message>
      <Button
        variant="outline"
        size="sm"
        className="mt-auto self-start"
        onClick={streaming ? stop : start}
      >
        {streaming ? "Stop" : "Replay"}
      </Button>
    </div>
  )
}
