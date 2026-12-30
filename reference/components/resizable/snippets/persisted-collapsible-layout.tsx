"use client"

import * as React from "react"
import { PanelLeftIcon } from "lucide-react"
import { useDefaultLayout, usePanelRef, type LayoutStorage } from "react-resizable-panels"

import { Button } from "@/components/ui/button"
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable"

/** localStorage that does not throw during server rendering (the library default reads it during render). */
const safeStorage: LayoutStorage = {
  getItem: (key) => (typeof window === "undefined" ? null : window.localStorage.getItem(key)),
  setItem: (key, value) => {
    if (typeof window !== "undefined") window.localStorage.setItem(key, value)
  },
}

/**
 * Editor layout: collapsible file panel + main area, sizes remembered across reloads.
 * - Panel `id`s are the keys of the saved layout: keep them stable.
 * - Sizes are STRINGS with units ("20%"); a bare number means pixels in react-resizable-panels v4.
 * - usePanelRef() gives collapse()/expand()/isCollapsed() for a toolbar toggle.
 */
export default function PersistedCollapsibleLayout() {
  const { defaultLayout, onLayoutChanged } = useDefaultLayout({
    id: "editor-layout",
    storage: safeStorage,
  })
  const filesRef = usePanelRef()
  const [collapsed, setCollapsed] = React.useState(false)

  return (
    <div className="flex h-80 w-full max-w-2xl flex-col rounded-lg border">
      <div className="flex items-center gap-2 border-b p-1">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={collapsed ? "Show files" : "Hide files"}
          onClick={() => {
            const panel = filesRef.current
            if (!panel) return
            if (panel.isCollapsed()) panel.expand()
            else panel.collapse()
          }}
        >
          <PanelLeftIcon />
        </Button>
      </div>
      <ResizablePanelGroup
        id="editor-layout"
        orientation="horizontal"
        defaultLayout={defaultLayout}
        onLayoutChanged={onLayoutChanged}
        className="min-h-0 flex-1"
      >
        <ResizablePanel
          id="files"
          panelRef={filesRef}
          defaultSize="25%"
          minSize="15%"
          maxSize="40%"
          collapsible
          onResize={(size) => setCollapsed(size.asPercentage === 0)}
        >
          <div className="p-3 text-sm text-muted-foreground">Files</div>
        </ResizablePanel>
        <ResizableHandle withHandle />
        <ResizablePanel id="editor" defaultSize="75%" minSize="40%">
          <div className="p-3 text-sm">Editor</div>
        </ResizablePanel>
      </ResizablePanelGroup>
    </div>
  )
}
