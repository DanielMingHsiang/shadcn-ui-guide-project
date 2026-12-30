"use client"

import * as React from "react"
import { CopyIcon, ExternalLinkIcon, MoreHorizontalIcon, StarIcon, Trash2Icon, type LucideIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

/**
 * Domain wrapper: a typed, data-driven actions menu built on the exported parts.
 * components/ui/dropdown-menu.tsx stays untouched.
 * - Icons are passed as components (not string keys) and are auto-sized by the item styles.
 * - Link actions render the item as <a> via `render` (MenuItem defaults nativeButton to false).
 *   Next.js: render={<Link href={href} />} from "next/link"; Vite + React Router: render={<Link to={href} />}.
 */
export type RowAction =
  | { type?: "action"; label: string; icon?: LucideIcon; shortcut?: string; destructive?: boolean; disabled?: boolean; onSelect: () => void }
  | { type: "link"; label: string; icon?: LucideIcon; href: string }

type RowActionsMenuProps = {
  /** Accessible name for the icon-only trigger, e.g. "Actions for invoice INV-001". */
  label: string
  /** Groups are separated by DropdownMenuSeparator. */
  groups: RowAction[][]
}

export function RowActionsMenu({ label, groups }: RowActionsMenuProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="icon-sm" aria-label={label} />}>
        <MoreHorizontalIcon />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-44">
        {groups.map((group, index) => (
          <React.Fragment key={index}>
            {index > 0 && <DropdownMenuSeparator />}
            <DropdownMenuGroup>
              {group.map((action) => {
                const Icon = action.icon
                if (action.type === "link") {
                  return (
                    <DropdownMenuItem key={action.label} render={<a href={action.href} />}>
                      {Icon && <Icon />}
                      {action.label}
                    </DropdownMenuItem>
                  )
                }
                return (
                  <DropdownMenuItem
                    key={action.label}
                    variant={action.destructive ? "destructive" : "default"}
                    disabled={action.disabled}
                    onClick={action.onSelect}
                  >
                    {Icon && <Icon />}
                    {action.label}
                    {action.shortcut && <DropdownMenuShortcut>{action.shortcut}</DropdownMenuShortcut>}
                  </DropdownMenuItem>
                )
              })}
            </DropdownMenuGroup>
          </React.Fragment>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

// Default export = the rendered demo.
export default function RowActionsMenuDemo() {
  const [log, setLog] = React.useState<string>("")
  return (
    <div className="flex w-full max-w-sm items-center justify-between rounded-lg border p-3 text-sm">
      <span>INV-001 · {log || "no action yet"}</span>
      <RowActionsMenu
        label="Actions for invoice INV-001"
        groups={[
          [
            { label: "Copy ID", icon: CopyIcon, shortcut: "⌘C", onSelect: () => setLog("copied") },
            { label: "Favorite", icon: StarIcon, onSelect: () => setLog("favorited") },
            { type: "link", label: "Open", icon: ExternalLinkIcon, href: "#inv-001" },
          ],
          [{ label: "Delete", icon: Trash2Icon, destructive: true, onSelect: () => setLog("deleted") }],
        ]}
      />
    </div>
  )
}
