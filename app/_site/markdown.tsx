import ReactMarkdown from "react-markdown"
import remarkGfm from "remark-gfm"

export function Markdown({ source }: { source: string }) {
  return (
    <div className="prose prose-sm max-w-none dark:prose-invert [&_pre]:overflow-auto [&_pre]:rounded-md [&_pre]:bg-muted [&_pre]:p-4 [&_table]:text-sm">
      <ReactMarkdown remarkPlugins={[remarkGfm]}>{source}</ReactMarkdown>
    </div>
  )
}
