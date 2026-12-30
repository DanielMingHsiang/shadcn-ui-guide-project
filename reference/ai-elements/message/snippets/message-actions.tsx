"use client"

import * as React from "react"
import { CheckIcon, CopyIcon, PencilIcon, RefreshCcwIcon, ThumbsDownIcon, ThumbsUpIcon } from "lucide-react"

import { Bubble, BubbleContent } from "@/components/ui/bubble"
import { Button } from "@/components/ui/button"
import { Message, MessageContent, MessageFooter } from "@/components/ui/message"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

/**
 * Domain wrappers for turn actions, so every message in the app gets the same behavior:
 * - MessageAction: ghost icon Button in a Tooltip, label doubles as aria-label (Base UI: TooltipTrigger render={<Button/>}).
 * - useCopied: copy to clipboard, show a check for 2 s.
 * - AssistantActions: Copy · Good/Bad (aria-pressed toggles) · Retry. UserActions: Copy · Edit.
 */
export function MessageAction({ label, children, ...props }: React.ComponentProps<typeof Button> & { label: string }) {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} {...props} />}>{children}</TooltipTrigger>
      <TooltipContent>
        <p>{label}</p>
      </TooltipContent>
    </Tooltip>
  )
}

function useCopied() {
  const [copied, setCopied] = React.useState(false)
  React.useEffect(() => {
    if (!copied) return
    const timeout = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(timeout)
  }, [copied])
  const copy = React.useCallback(async (text: string) => {
    await navigator.clipboard.writeText(text)
    setCopied(true)
  }, [])
  return { copied, copy }
}

export type Feedback = "like" | "dislike" | null

export function AssistantActions({
  text,
  feedback,
  onFeedbackChange,
  onRetry,
}: {
  text: string
  feedback: Feedback
  onFeedbackChange: (value: Feedback) => void
  onRetry?: () => void
}) {
  const { copied, copy } = useCopied()
  return (
    // Ghost assistant replies have no bubble padding, so drop the footer padding too.
    <MessageFooter className="px-0">
      <MessageAction label={copied ? "Copied" : "Copy"} onClick={() => void copy(text)}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </MessageAction>
      <MessageAction
        label="Good response"
        aria-pressed={feedback === "like"}
        onClick={() => onFeedbackChange(feedback === "like" ? null : "like")}
      >
        <ThumbsUpIcon className={feedback === "like" ? "fill-current" : undefined} />
      </MessageAction>
      <MessageAction
        label="Bad response"
        aria-pressed={feedback === "dislike"}
        onClick={() => onFeedbackChange(feedback === "dislike" ? null : "dislike")}
      >
        <ThumbsDownIcon className={feedback === "dislike" ? "fill-current" : undefined} />
      </MessageAction>
      {onRetry && (
        <MessageAction label="Retry" onClick={onRetry}>
          <RefreshCcwIcon />
        </MessageAction>
      )}
    </MessageFooter>
  )
}

export function UserActions({ text, onEdit }: { text: string; onEdit?: () => void }) {
  const { copied, copy } = useCopied()
  return (
    <MessageFooter>
      <MessageAction label={copied ? "Copied" : "Copy"} onClick={() => void copy(text)}>
        {copied ? <CheckIcon /> : <CopyIcon />}
      </MessageAction>
      {onEdit && (
        <MessageAction label="Edit" onClick={onEdit}>
          <PencilIcon />
        </MessageAction>
      )}
    </MessageFooter>
  )
}

export default function MessageActionsDemo() {
  const [feedback, setFeedback] = React.useState<Feedback>(null)
  const question = "How do I add a settings dialog?"
  const reply = "Install Dialog, then open it from the gear button in the header. Esc closes it."
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-8 text-sm">
      <Message align="end">
        <MessageContent className="gap-2">
          <Bubble align="end" variant="muted">
            <BubbleContent>{question}</BubbleContent>
          </Bubble>
          <UserActions text={question} onEdit={() => {}} />
        </MessageContent>
      </Message>
      <Message>
        <MessageContent className="gap-2">
          <p>{reply}</p>
          <AssistantActions text={reply} feedback={feedback} onFeedbackChange={setFeedback} onRetry={() => {}} />
        </MessageContent>
      </Message>
    </div>
  )
}
