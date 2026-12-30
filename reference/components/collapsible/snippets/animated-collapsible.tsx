"use client"

import { ChevronDownIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

/**
 * The installed CollapsibleContent has NO animation classes. Animate height with the
 * Base UI CSS variable and the starting/ending style attributes.
 * The chevron reads the root's data-open through the named group.
 */
export default function AnimatedCollapsible() {
  return (
    <Collapsible className="group/collapsible w-full max-w-sm rounded-lg border">
      <CollapsibleTrigger
        render={<Button variant="ghost" className="w-full justify-between rounded-b-none" />}
      >
        Advanced options
        <ChevronDownIcon className="transition-transform duration-200 group-data-open/collapsible:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="h-(--collapsible-panel-height) overflow-hidden transition-[height] duration-200 ease-out data-ending-style:h-0 data-starting-style:h-0">
        <div className="flex flex-col gap-2 p-3 text-sm text-muted-foreground">
          <p>Retry failed jobs automatically.</p>
          <p>Keep logs for 30 days.</p>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
