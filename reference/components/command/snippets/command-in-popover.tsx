"use client"

import * as React from "react"
import { TagIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

/**
 * Composition: Command inside a Popover as a quick-action picker (e.g. "apply labels" in a toolbar).
 * - data-checked on CommandItem reveals the built-in check icon (group-data-[checked=true]/command-item).
 * - This is an ACTION menu that applies changes immediately. For a form field value, use Combobox.
 */
const labels = ["bug", "feature", "docs", "good first issue", "wontfix"]

export default function CommandInPopover() {
  const [selected, setSelected] = React.useState<string[]>(["bug"])

  function toggle(label: string) {
    setSelected((current) =>
      current.includes(label) ? current.filter((l) => l !== label) : [...current, label]
    )
  }

  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" size="sm" />}>
        <TagIcon data-icon="inline-start" />
        Labels ({selected.length})
      </PopoverTrigger>
      <PopoverContent className="w-56 p-0" align="start">
        <Command>
          <CommandInput placeholder="Filter labels…" />
          <CommandList>
            <CommandEmpty>No labels.</CommandEmpty>
            <CommandGroup>
              {labels.map((label) => (
                <CommandItem
                  key={label}
                  value={label}
                  data-checked={selected.includes(label)}
                  onSelect={() => toggle(label)}
                >
                  {label}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}
