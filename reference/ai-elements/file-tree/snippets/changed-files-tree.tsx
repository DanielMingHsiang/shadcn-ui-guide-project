"use client"

import * as React from "react"
import { ChevronRightIcon, FileIcon, FolderIcon } from "lucide-react"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"

/**
 * File Tree built from what an agent usually returns: a flat list of changed
 * paths with a change kind (the official demo starts from a nested tree).
 * Folders open only when they contain the selected file; each file row shows
 * its change kind (sr-only text) and diff stat inside the same Button.
 */
type Change = {
  path: string
  kind: "added" | "modified" | "deleted"
  additions: number
  deletions: number
}

type FileNode =
  | { type: "file"; name: string; path: string; change: Change }
  | { type: "folder"; name: string; path: string; children: FileNode[] }

const CHANGES: Change[] = [
  { path: "app/page.tsx", kind: "modified", additions: 12, deletions: 4 },
  { path: "app/settings/page.tsx", kind: "added", additions: 58, deletions: 0 },
  {
    path: "components/ui/button.tsx",
    kind: "modified",
    additions: 3,
    deletions: 1,
  },
  {
    path: "components/legacy-button.tsx",
    kind: "deleted",
    additions: 0,
    deletions: 41,
  },
]

function buildTree(changes: Change[]): FileNode[] {
  const root: FileNode[] = []

  for (const change of changes) {
    const segments = change.path.split("/")
    let level = root

    segments.forEach((name, index) => {
      const path = segments.slice(0, index + 1).join("/")

      if (index === segments.length - 1) {
        level.push({ type: "file", name, path, change })
        return
      }

      let folder = level.find(
        (node): node is Extract<FileNode, { type: "folder" }> =>
          node.type === "folder" && node.path === path
      )

      if (!folder) {
        folder = { type: "folder", name, path, children: [] }
        level.push(folder)
      }

      level = folder.children
    })
  }

  // Folders first, then files, each alphabetical.
  const sort = (nodes: FileNode[]): FileNode[] =>
    nodes
      .map((node) =>
        node.type === "folder" ? { ...node, children: sort(node.children) } : node
      )
      .sort((a, b) =>
        a.type === b.type ? a.name.localeCompare(b.name) : a.type === "folder" ? -1 : 1
      )

  return sort(root)
}

const KIND_LABEL: Record<Change["kind"], string> = {
  added: "added",
  modified: "modified",
  deleted: "deleted",
}

function FileTreeNode({
  node,
  selected,
  onSelect,
}: {
  node: FileNode
  selected: string
  onSelect: (path: string) => void
}) {
  if (node.type === "folder") {
    return (
      <Collapsible defaultOpen={selected.startsWith(`${node.path}/`)}>
        <CollapsibleTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start font-normal aria-expanded:bg-transparent aria-expanded:hover:bg-muted dark:aria-expanded:hover:bg-muted/50"
            />
          }
        >
          <ChevronRightIcon className="transition-transform group-data-panel-open/button:rotate-90" />
          <FolderIcon />
          {node.name}
        </CollapsibleTrigger>
        <CollapsibleContent>
          <div className="ml-4 flex flex-col">
            {node.children.map((child) => (
              <FileTreeNode
                key={child.path}
                node={child}
                selected={selected}
                onSelect={onSelect}
              />
            ))}
          </div>
        </CollapsibleContent>
      </Collapsible>
    )
  }

  const { kind, additions, deletions } = node.change
  const isSelected = selected === node.path

  return (
    <Button
      variant="ghost"
      size="sm"
      className={cn(
        "w-full justify-start font-normal",
        isSelected && "bg-accent text-accent-foreground",
        kind === "deleted" && "text-muted-foreground"
      )}
      aria-current={isSelected ? "true" : undefined}
      onClick={() => onSelect(node.path)}
    >
      <FileIcon />
      <span
        className={cn("min-w-0 truncate", kind === "deleted" && "line-through")}
      >
        {node.name}
      </span>
      <span className="sr-only">, {KIND_LABEL[kind]}</span>
      <span className="ml-auto text-xs text-muted-foreground tabular-nums">
        +{additions} −{deletions}
      </span>
    </Button>
  )
}

export default function ChangedFilesTree() {
  const tree = React.useMemo(() => buildTree(CHANGES), [])
  const [selected, setSelected] = React.useState("components/ui/button.tsx")

  return (
    <div className="flex w-full max-w-xs flex-col gap-2 py-6 text-sm">
      <p className="px-2 text-muted-foreground">
        Changed {CHANGES.length} files
      </p>
      <div className="flex flex-col">
        {tree.map((node) => (
          <FileTreeNode
            key={node.path}
            node={node}
            selected={selected}
            onSelect={setSelected}
          />
        ))}
      </div>
    </div>
  )
}
