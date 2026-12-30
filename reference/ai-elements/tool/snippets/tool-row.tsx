import * as React from "react"
import { FileTextIcon, PencilIcon, SearchIcon, TerminalIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
} from "@/components/ui/code-block"
import {
  Item,
  ItemActions,
  ItemContent,
  ItemDescription,
  ItemMedia,
  ItemTitle,
} from "@/components/ui/item"
import {
  Trace,
  TraceCollapsible,
  TraceCollapsibleContent,
  TraceCollapsibleTrigger,
  TraceDescription,
  TraceIcon,
  TraceLine,
  TraceTitle,
} from "@/components/ui/trace"

/**
 * Domain wrapper: one typed ToolRow for every tool call, built on Trace + CodeBlock + Item.
 * components/ui/* stays untouched. `ToolCall` mirrors the AI SDK tool part states
 * (input-streaming … output-denied) so a real `part` maps 1:1; here it is local data.
 */
type ToolName = "runCommand" | "readFile" | "searchCode" | "editFile"

type Base = { id: string; tool: ToolName; target: string }

export type ToolCall =
  | (Base & { state: "input-streaming" | "input-available" })
  | (Base & { state: "approval-requested"; approvalId: string })
  | (Base & { state: "approval-responded"; approved: boolean })
  | (Base & { state: "output-available"; output: string; durationMs?: number })
  | (Base & { state: "output-error"; errorText: string })
  | (Base & { state: "output-denied" })

const TOOLS: Record<
  ToolName,
  { icon: React.ReactNode; running: string; done: string; failed: string }
> = {
  runCommand: { icon: <TerminalIcon />, running: "Running", done: "Ran", failed: "Failed to run" },
  readFile: { icon: <FileTextIcon />, running: "Reading", done: "Read", failed: "Failed to read" },
  searchCode: { icon: <SearchIcon />, running: "Searching for", done: "Searched for", failed: "Failed to search for" },
  editFile: { icon: <PencilIcon />, running: "Editing", done: "Edited", failed: "Failed to edit" },
}

/** Map a tool state to TraceLine status + verb. Never pass the SDK state through as `status`. */
export function describeToolCall(call: ToolCall, streaming: boolean) {
  const t = TOOLS[call.tool]
  switch (call.state) {
    case "input-streaming":
    case "input-available":
      // Still waiting after the chat stopped = it will never finish.
      return streaming
        ? { status: "running" as const, verb: t.running }
        : { status: "error" as const, verb: t.failed }
    case "approval-responded":
      return call.approved
        ? { status: "running" as const, verb: t.running }
        : { status: undefined, verb: "Denied" }
    case "output-denied":
      return { status: undefined, verb: "Denied" }
    case "output-error":
      return { status: "error" as const, verb: t.failed }
    default:
      return { status: undefined, verb: t.done }
  }
}

export function ToolRow({
  call,
  streaming,
  defaultOpen,
}: {
  call: Exclude<ToolCall, { state: "approval-requested" }>
  streaming: boolean
  defaultOpen?: boolean
}) {
  const { status, verb } = describeToolCall(call, streaming)
  const line = (
    <TraceLine status={status}>
      <TraceIcon>{TOOLS[call.tool].icon}</TraceIcon>
      <TraceTitle>
        {verb} {call.target}
      </TraceTitle>
      {call.state === "output-available" && call.durationMs !== undefined && (
        <TraceDescription>{(call.durationMs / 1000).toFixed(1)}s</TraceDescription>
      )}
    </TraceLine>
  )

  // A row is a plain line until there is output to open (chat.md rule).
  if (call.state !== "output-available" && call.state !== "output-error") {
    return line
  }

  const failed = call.state === "output-error"
  const text = failed ? call.errorText : call.output

  return (
    <TraceCollapsible defaultOpen={defaultOpen ?? failed}>
      <TraceCollapsibleTrigger>{line}</TraceCollapsibleTrigger>
      <TraceCollapsibleContent>
        <CodeBlock size="sm" variant={failed ? "destructive" : "default"}>
          {/* No header: actions float top-right and show on hover/focus. */}
          <CodeBlockActions>
            <CodeBlockCopyButton value={text} />
          </CodeBlockActions>
          <CodeBlockContent wrap className="max-h-64">
            {text}
          </CodeBlockContent>
        </CodeBlock>
      </TraceCollapsibleContent>
    </TraceCollapsible>
  )
}

/** A pending approval is a prompt, not a Trace row: an Item rendered OUTSIDE Trace. */
export function ToolApprovalPrompt({
  call,
  onRespond,
}: {
  call: Extract<ToolCall, { state: "approval-requested" }>
  onRespond: (approvalId: string, approved: boolean) => void
}) {
  return (
    <Item variant="outline" size="sm">
      <ItemMedia variant="icon">{TOOLS[call.tool].icon}</ItemMedia>
      <ItemContent>
        <ItemTitle>Run {call.target}?</ItemTitle>
        <ItemDescription>The command runs in this project.</ItemDescription>
      </ItemContent>
      <ItemActions>
        <Button size="sm" variant="outline" onClick={() => onRespond(call.approvalId, false)}>
          Deny
        </Button>
        <Button size="sm" onClick={() => onRespond(call.approvalId, true)}>
          Approve
        </Button>
      </ItemActions>
    </Item>
  )
}

/**
 * Render a list of calls: consecutive rows share one Trace; a pending approval ends the run
 * and sits between Traces.
 */
export function ToolCalls({
  calls,
  streaming,
  onRespond,
}: {
  calls: ToolCall[]
  streaming: boolean
  onRespond: (approvalId: string, approved: boolean) => void
}) {
  const blocks: React.ReactNode[] = []
  let run: Exclude<ToolCall, { state: "approval-requested" }>[] = []
  const flush = () => {
    if (run.length === 0) return
    const rows = run
    blocks.push(
      <Trace key={`run-${rows[0].id}`}>
        {rows.map((call) => (
          <ToolRow key={call.id} call={call} streaming={streaming} />
        ))}
      </Trace>
    )
    run = []
  }
  for (const call of calls) {
    if (call.state === "approval-requested") {
      flush()
      blocks.push(<ToolApprovalPrompt key={call.id} call={call} onRespond={onRespond} />)
    } else {
      run.push(call)
    }
  }
  flush()
  return <div className="flex flex-col gap-3">{blocks}</div>
}

const EVERY_STATE: ToolCall[] = [
  { id: "1", tool: "searchCode", target: "cacheKey", state: "output-available", output: "next.config.ts\nscripts/optimize-images.ts", durationMs: 420 },
  { id: "2", tool: "readFile", target: "next.config.ts", state: "input-available" },
  { id: "3", tool: "runCommand", target: "pnpm lint", state: "output-error", errorText: "Command timed out after 120 seconds." },
  { id: "4", tool: "runCommand", target: "rm -rf dist", state: "approval-requested", approvalId: "ap_1" },
  { id: "5", tool: "runCommand", target: "git push --force", state: "output-denied" },
  { id: "6", tool: "editFile", target: "app/page.tsx", state: "approval-responded", approved: true },
]

export default function ToolRowStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6 text-sm">
      <ToolCalls calls={EVERY_STATE} streaming onRespond={() => {}} />
      <div className="flex flex-col gap-2">
        <p className="text-muted-foreground">Same calls after the chat stopped:</p>
        <ToolCalls
          calls={EVERY_STATE.filter((c) => c.state !== "approval-requested")}
          streaming={false}
          onRespond={() => {}}
        />
      </div>
    </div>
  )
}
