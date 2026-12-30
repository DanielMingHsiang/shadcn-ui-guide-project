import * as React from "react"
import { createChat } from "@shadcn/helpers/ai-sdk"
import type { UIMessage } from "ai"

import { Button } from "@/components/ui/button"
import {
  HoverCard,
  HoverCardContent,
  HoverCardTrigger,
} from "@/components/ui/hover-card"

/**
 * Placing `source-url` parts inside the sentence. The AI SDK streams sources
 * as separate parts, so the model writes markers like [1] in its text and
 * this component swaps each marker for a citation (the official demo
 * hard-codes the sentences instead). Offline: createChat scripts the reply.
 */
type SourcePart = Extract<UIMessage["parts"][number], { type: "source-url" }>

const [, reply] = createChat()
  .user("Why does the page show before the data loads?")
  .assistant(({ writer }) => {
    writer.text(
      "The App Router streams a route in chunks [1]. A Suspense boundary sends its fallback first and swaps in the finished HTML later [2]. Unknown markers like [9] stay as text."
    )
    writer.sourceUrl({
      url: "https://nextjs.org/docs/app/getting-started/linking-and-navigating",
      title: "Linking and Navigating",
    })
    writer.sourceUrl({
      url: "https://react.dev/reference/react/Suspense",
      title: "<Suspense>",
    })
  })
  .get()

function hostname(url: string) {
  return new URL(url).hostname.replace(/^www\./, "")
}

function Citation({ source }: { source: SourcePart }) {
  const host = hostname(source.url)

  return (
    <HoverCard>
      <HoverCardTrigger
        delay={10}
        closeDelay={100}
        render={<Button variant="secondary" size="xs" />}
      >
        {host}
      </HoverCardTrigger>
      <HoverCardContent className="flex w-64 flex-col gap-1">
        <div className="font-medium">{source.title ?? host}</div>
        <a
          href={source.url}
          target="_blank"
          rel="noreferrer"
          className="text-xs text-muted-foreground underline-offset-4 hover:underline"
        >
          {host}
          <span className="sr-only"> (opens in a new tab)</span>
        </a>
      </HoverCardContent>
    </HoverCard>
  )
}

function CitedText({ text, sources }: { text: string; sources: SourcePart[] }) {
  // split with a capture group keeps the markers at odd indexes.
  return text.split(/\[(\d+)\]/g).map((chunk, index) => {
    if (index % 2 === 0) {
      return <React.Fragment key={index}>{chunk}</React.Fragment>
    }

    const source = sources[Number(chunk) - 1]

    return source ? (
      <Citation key={index} source={source} />
    ) : (
      <React.Fragment key={index}>[{chunk}]</React.Fragment>
    )
  })
}

export default function CitedAnswer() {
  const text = reply.parts
    .map((part) => (part.type === "text" ? part.text : ""))
    .join("")
  const sources = reply.parts.filter(
    (part): part is SourcePart => part.type === "source-url"
  )

  return (
    <p className="mx-auto max-w-sm py-6 text-sm leading-relaxed">
      <CitedText text={text} sources={sources} />
    </p>
  )
}
