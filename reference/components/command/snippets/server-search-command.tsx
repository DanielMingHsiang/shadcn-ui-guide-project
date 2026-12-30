"use client"

import * as React from "react"

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"

/**
 * Extending: results come from your own search (server, index, fuzzy lib).
 * - shouldFilter={false}: cmdk stops filtering/sorting; you render exactly the items to show.
 * - Controlled search via value/onValueChange on CommandInput.
 * - Stable `value` per item (ids), because labels can repeat.
 */
type Doc = { id: string; title: string; section: string }

const index: Doc[] = [
  { id: "d1", title: "Installation", section: "Getting started" },
  { id: "d2", title: "Theming", section: "Getting started" },
  { id: "d3", title: "Dark mode", section: "Guides" },
  { id: "d4", title: "Forms", section: "Guides" },
  { id: "d5", title: "Data table", section: "Guides" },
]

function search(query: string): Doc[] {
  const q = query.trim().toLowerCase()
  if (!q) return index.slice(0, 3)
  return index.filter((d) => d.title.toLowerCase().includes(q) || d.section.toLowerCase().includes(q))
}

export default function ServerSearchCommand() {
  const [query, setQuery] = React.useState("")
  const [opened, setOpened] = React.useState<string | null>(null)
  const results = React.useMemo(() => search(query), [query])

  return (
    <div className="flex w-full max-w-sm flex-col gap-2">
      <Command shouldFilter={false} className="rounded-lg border">
        <CommandInput value={query} onValueChange={setQuery} placeholder="Search docs…" />
        <CommandList>
          <CommandEmpty>No documents match “{query}”.</CommandEmpty>
          {results.length > 0 && (
            <CommandGroup heading={query ? "Results" : "Popular"}>
              {results.map((doc) => (
                <CommandItem key={doc.id} value={doc.id} onSelect={() => setOpened(doc.title)}>
                  <span>{doc.title}</span>
                  <span className="ml-auto text-xs text-muted-foreground">{doc.section}</span>
                </CommandItem>
              ))}
            </CommandGroup>
          )}
        </CommandList>
      </Command>
      <span className="text-xs text-muted-foreground">opened: {opened ?? "none"}</span>
    </div>
  )
}
