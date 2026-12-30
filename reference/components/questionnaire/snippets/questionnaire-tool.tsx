"use client"

import * as React from "react"
import { useChat } from "@ai-sdk/react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import { lastAssistantMessageIsCompleteWithToolCalls, type UIDataTypes, type UIMessage } from "ai"

import { Button } from "@/components/ui/button"
import { Message, MessageContent } from "@/components/ui/message"
import {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoices,
  QuestionnaireError,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
} from "@/components/ui/questionnaire"

/**
 * Not in the official demos: Questionnaire as a client-executed AI tool ("human in the loop").
 * The assistant calls `askQuestions`; the part stays `input-available` until the user submits,
 * then addToolOutput + sendAutomaticallyWhen resume the turn. Runs offline with the scripted
 * transport from @shadcn/helpers/ai-sdk (no API key). Swap `transport` for a real one in production.
 */
type Question = { name: string; prompt: string; required: boolean; choices: { value: string; label: string }[] }

type ChatMessage = UIMessage<
  unknown,
  UIDataTypes,
  { askQuestions: { input: { questions: Question[] }; output: { answers: Record<string, string> } } }
>

const questions: Question[] = [
  {
    name: "framework",
    prompt: "Which framework is the project on?",
    required: true,
    choices: [
      { value: "next", label: "Next.js" },
      { value: "vite", label: "Vite" },
    ],
  },
  {
    name: "auth",
    prompt: "Add authentication pages too? (optional)",
    required: false,
    choices: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },
]

const chat = createChat<ChatMessage>()
  .user("Scaffold a settings page for me.")
  .assistant(({ writer }) => {
    writer.text("Two quick questions first.")
    writer.tool("askQuestions", { input: { questions } }) // no output: the turn pauses here
  })
  .assistant(({ writer, toolCall }) => {
    const answers = toolCall?.name === "askQuestions" ? toolCall.output?.answers : undefined
    writer.text(`Scaffolding for ${answers?.framework ?? "your framework"}${answers?.auth === "yes" ? " with auth pages" : ""}.`)
  })

const transport = chat.transport({ delayMs: 20, fallback: "That was the whole script." })

export default function QuestionnaireToolDemo() {
  const { messages, sendMessage, addToolOutput, status } = useChat<ChatMessage>({
    messages: chat.get(0),
    transport,
    sendAutomaticallyWhen: lastAssistantMessageIsCompleteWithToolCalls,
  })
  const next = chat.next(messages)

  return (
    <div className="flex w-full max-w-md flex-col gap-4 text-sm">
      {messages.map((message) => (
        <Message key={message.id} align={message.role === "user" ? "end" : "start"}>
          <MessageContent>
            {message.parts.map((part, index) => {
              if (part.type === "text") return <p key={index}>{part.text}</p>
              if (part.type !== "tool-askQuestions" || part.state !== "input-available") return null
              return (
                <Questionnaire
                  key={index}
                  className="rounded-lg border p-4"
                  items={part.input.questions}
                  onSubmit={(event) => {
                    event.preventDefault()
                    const data = new FormData(event.currentTarget)
                    const answers = Object.fromEntries(
                      part.input.questions.flatMap((q) => (data.has(q.name) ? [[q.name, String(data.get(q.name))]] : []))
                    )
                    void addToolOutput({ tool: "askQuestions", toolCallId: part.toolCallId, output: { answers } })
                  }}
                >
                  <QuestionnaireProgress />
                  {part.input.questions.map((q) => (
                    <QuestionnaireItem key={q.name} name={q.name} required={q.required}>
                      <QuestionnaireTitle>{q.prompt}</QuestionnaireTitle>
                      <QuestionnaireChoices>
                        {q.choices.map((choice) => (
                          <QuestionnaireChoice key={choice.value} value={choice.value}>
                            {choice.label}
                          </QuestionnaireChoice>
                        ))}
                      </QuestionnaireChoices>
                      <QuestionnaireError />
                    </QuestionnaireItem>
                  ))}
                  <QuestionnaireActions>
                    <QuestionnairePrevious />
                    <QuestionnaireSkip />
                    <QuestionnaireNext />
                    <QuestionnaireSubmit />
                  </QuestionnaireActions>
                </Questionnaire>
              )
            })}
          </MessageContent>
        </Message>
      ))}
      {next && (
        <Button className="self-start" disabled={status !== "ready"} onClick={() => void sendMessage(next)}>
          Send: “{next.parts[0]?.type === "text" ? next.parts[0].text : "next"}”
        </Button>
      )}
    </div>
  )
}
