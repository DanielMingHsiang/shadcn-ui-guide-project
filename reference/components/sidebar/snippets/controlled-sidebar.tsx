"use client"

import * as React from "react"
import { FileTextIcon, FolderIcon, PanelLeftCloseIcon, PanelLeftOpenIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  useSidebar,
} from "@/components/ui/sidebar"

const docs = [
  { id: "intro", title: "Introduction", icon: <FileTextIcon /> },
  { id: "guides", title: "Guides", icon: <FolderIcon /> },
  { id: "api", title: "API reference", icon: <FileTextIcon /> },
]

/** Custom trigger: useSidebar() only works below SidebarProvider. */
function ToggleButton() {
  const { state, isMobile, openMobile, toggleSidebar } = useSidebar()
  const open = isMobile ? openMobile : state === "expanded"

  return (
    <Button variant="ghost" size="sm" onClick={toggleSidebar}>
      {open ? <PanelLeftCloseIcon /> : <PanelLeftOpenIcon />}
      {open ? "Hide" : "Show"} navigation
    </Button>
  )
}

/** Menu that closes the mobile sheet after a selection (the sheet does not close on its own). */
function DocsMenu({
  active,
  onSelect,
}: {
  active: string
  onSelect: (id: string) => void
}) {
  const { isMobile, setOpenMobile } = useSidebar()

  return (
    <SidebarMenu>
      {docs.map((doc) => (
        <SidebarMenuItem key={doc.id}>
          <SidebarMenuButton
            isActive={doc.id === active}
            onClick={() => {
              onSelect(doc.id)
              if (isMobile) setOpenMobile(false)
            }}
          >
            {doc.icon}
            <span>{doc.title}</span>
          </SidebarMenuButton>
        </SidebarMenuItem>
      ))}
    </SidebarMenu>
  )
}

/**
 * Controlled desktop state: the parent owns `open` (e.g. to collapse the sidebar while an
 * editor is in focus mode). `open`/`onOpenChange` only control the DESKTOP state;
 * the mobile sheet state is separate (`openMobile` / `setOpenMobile` from useSidebar).
 */
export default function ControlledSidebar() {
  const [open, setOpen] = React.useState(true)
  const [active, setActive] = React.useState("intro")

  return (
    <SidebarProvider open={open} onOpenChange={setOpen}>
      <Sidebar>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Docs</SidebarGroupLabel>
            <SidebarGroupContent>
              <DocsMenu active={active} onSelect={setActive} />
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <header className="flex h-12 items-center gap-2 border-b px-4">
          <ToggleButton />
          <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
            Focus mode
          </Button>
          <span className="ml-auto text-xs text-muted-foreground">
            desktop open: {String(open)}
          </span>
        </header>
        <div className="p-4 text-sm">Current page: {active}</div>
      </SidebarInset>
    </SidebarProvider>
  )
}
