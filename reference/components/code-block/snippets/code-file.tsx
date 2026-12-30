"use client"

import * as React from "react"
import { FileCodeIcon } from "lucide-react"

import {
  CodeBlock,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "@/components/ui/code-block"
import { useHighlightedCode } from "@/hooks/use-highlighted-code"

/**
 * Domain wrapper the official demos do not show: syntax highlighting (useHighlightedCode)
 * COMBINED with per-line variants (highlighted / added / removed), line numbers, a header
 * and a copy button. The hook returns one node per line, so the line index maps to
 * CodeBlockLine and its variant.
 */
type LineVariant = "default" | "added" | "removed" | "highlighted"

export function CodeFile({
  code,
  language,
  title,
  lineVariants = {},
  startLine = 1,
}: {
  code: string
  language: string // a key or alias from lib/highlighter.tsx, or "ansi"; unknown = plain text
  title?: string
  lineVariants?: Record<number, LineVariant> // keyed by displayed line number
  startLine?: number
}) {
  const lines = useHighlightedCode(code, language)

  return (
    <CodeBlock>
      {title && (
        <CodeBlockHeader>
          <CodeBlockTitle>
            <FileCodeIcon />
            {title}
          </CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} />
          </CodeBlockActions>
        </CodeBlockHeader>
      )}
      <CodeBlockContent lineNumbers startLine={startLine} className="max-h-80">
        {lines.map((line, index) => (
          <CodeBlockLine key={index} variant={lineVariants[startLine + index] ?? "default"}>
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlock>
  )
}

const example = `export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("q") ?? ""
  const results = await search(query)
  return Response.json({ results })
}`

export default function CodeFileDemo() {
  return (
    <div className="w-full max-w-lg">
      <CodeFile
        code={example}
        language="ts"
        title="app/api/search/route.ts"
        startLine={10}
        lineVariants={{ 12: "removed", 13: "added", 14: "highlighted" }}
      />
    </div>
  )
}
