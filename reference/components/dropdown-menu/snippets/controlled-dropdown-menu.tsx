"use client"

import * as React from "react"
import { SlidersHorizontalIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

const COLUMNS = ["name", "status", "owner", "updated"] as const
type Column = (typeof COLUMNS)[number]

/**
 * Controlled menu + controlled checkbox/radio state ("view options" for a table).
 * - Checkbox and radio items keep the menu open by default (Base UI closeOnClick = false).
 * - A plain item closes it (closeOnClick = true); `closeOnClick={false}` keeps it open.
 * - onOpenChange receives (open, eventDetails); eventDetails.reason says why.
 * - DropdownMenuLabel MUST be inside DropdownMenuGroup / DropdownMenuRadioGroup (Base UI throws otherwise).
 */
export default function ControlledDropdownMenu() {
  const [open, setOpen] = React.useState(false)
  const [visible, setVisible] = React.useState<Record<Column, boolean>>({
    name: true,
    status: true,
    owner: false,
    updated: true,
  })
  const [density, setDensity] = React.useState("comfortable")
  const [lastReason, setLastReason] = React.useState<string>("")

  return (
    <div className="flex flex-col items-start gap-2">
      <DropdownMenu
        open={open}
        onOpenChange={(next, details) => {
          setOpen(next)
          setLastReason(details.reason)
        }}
      >
        <DropdownMenuTrigger render={<Button variant="outline" />}>
          <SlidersHorizontalIcon data-icon="inline-start" />
          View
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Columns</DropdownMenuLabel>
            {COLUMNS.map((column) => (
              <DropdownMenuCheckboxItem
                key={column}
                className="capitalize"
                checked={visible[column]}
                disabled={column === "name"}
                onCheckedChange={(checked) => setVisible((prev) => ({ ...prev, [column]: checked }))}
              >
                {column}
              </DropdownMenuCheckboxItem>
            ))}
          </DropdownMenuGroup>
          <DropdownMenuSeparator />
          <DropdownMenuRadioGroup value={density} onValueChange={(value) => setDensity(value as string)}>
            <DropdownMenuLabel>Density</DropdownMenuLabel>
            <DropdownMenuRadioItem value="compact">Compact</DropdownMenuRadioItem>
            <DropdownMenuRadioItem value="comfortable">Comfortable</DropdownMenuRadioItem>
          </DropdownMenuRadioGroup>
          <DropdownMenuSeparator />
          <DropdownMenuGroup>
            <DropdownMenuItem
              closeOnClick={false}
              onClick={() => setVisible({ name: true, status: true, owner: true, updated: true })}
            >
              Show all (stays open)
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setOpen(false)}>Done</DropdownMenuItem>
          </DropdownMenuGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      <p className="text-xs text-muted-foreground">
        Visible: {COLUMNS.filter((c) => visible[c]).join(", ")} · {density}
        {lastReason && ` · last change: ${lastReason}`}
      </p>
    </div>
  )
}
