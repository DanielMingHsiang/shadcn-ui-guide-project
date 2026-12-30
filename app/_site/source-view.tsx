import { read } from "./data"

export function SourceView({ path }: { path: string }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-xs text-muted-foreground">{path}</summary>
      <pre className="mt-2 max-h-96 overflow-auto rounded-md bg-muted p-4 text-xs"><code>{read(path)}</code></pre>
    </details>
  )
}
