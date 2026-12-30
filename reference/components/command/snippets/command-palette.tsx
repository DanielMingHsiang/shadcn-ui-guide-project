"use client"

import * as React from "react"
import { FileTextIcon, LogOutIcon, MoonIcon, SettingsIcon, UserIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/components/ui/command"
import { Kbd } from "@/components/ui/kbd"

/**
 * App-wide command palette.
 * - CommandDialog does NOT include <Command>: wrap the content yourself.
 * - Controlled `open` so a global Ctrl/Cmd+K shortcut and a button can both open it.
 * - onSelect runs the action, then closes the dialog. Replace `run` with router.push (next/navigation)
 *   or navigate (react-router) in a real app.
 */
type Action = {
  id: string
  label: string
  group: "Pages" | "Account"
  icon: React.ReactNode
  keywords?: string[]
  shortcut?: string
}

const actions: Action[] = [
  { id: "docs", label: "Documentation", group: "Pages", icon: <FileTextIcon />, keywords: ["help", "guide"] },
  { id: "settings", label: "Settings", group: "Pages", icon: <SettingsIcon />, keywords: ["preferences"], shortcut: "⌘S" },
  { id: "profile", label: "Profile", group: "Account", icon: <UserIcon />, shortcut: "⌘P" },
  { id: "theme", label: "Toggle theme", group: "Account", icon: <MoonIcon />, keywords: ["dark", "light"] },
  { id: "logout", label: "Log out", group: "Account", icon: <LogOutIcon /> },
]

export default function CommandPalette() {
  const [open, setOpen] = React.useState(false)
  const [last, setLast] = React.useState<string | null>(null)

  React.useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault()
        setOpen((value) => !value)
      }
    }
    document.addEventListener("keydown", onKeyDown)
    return () => document.removeEventListener("keydown", onKeyDown)
  }, [])

  function run(action: Action) {
    setOpen(false)
    setLast(action.label)
  }

  const groups = ["Pages", "Account"] as const

  return (
    <div className="flex items-center gap-3">
      <Button variant="outline" onClick={() => setOpen(true)}>
        Search… <Kbd>Ctrl K</Kbd>
      </Button>
      <span className="text-xs text-muted-foreground">last: {last ?? "none"}</span>
      <CommandDialog open={open} onOpenChange={setOpen} title="Command palette" description="Search pages and actions">
        <Command loop>
          <CommandInput placeholder="Type a command or search…" />
          <CommandList>
            <CommandEmpty>No results found.</CommandEmpty>
            {groups.map((group, index) => (
              <React.Fragment key={group}>
                {index > 0 && <CommandSeparator />}
                <CommandGroup heading={group}>
                  {actions
                    .filter((action) => action.group === group)
                    .map((action) => (
                      <CommandItem
                        key={action.id}
                        value={action.id}
                        keywords={[action.label, ...(action.keywords ?? [])]}
                        onSelect={() => run(action)}
                      >
                        {action.icon}
                        <span>{action.label}</span>
                        {action.shortcut && <CommandShortcut>{action.shortcut}</CommandShortcut>}
                      </CommandItem>
                    ))}
                </CommandGroup>
              </React.Fragment>
            ))}
          </CommandList>
        </Command>
      </CommandDialog>
    </div>
  )
}
