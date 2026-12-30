---
component: file-tree
category: AI Elements
primitive: none
related: [collapsible, button, tool, trace, sidebar]
authored: true
---

# File Tree — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/collapsible.tsx` + `components/ui/button.tsx` (no `file-tree.tsx`; File Tree is a composition)

## 1. When to use

Use **File Tree** for the set of files the agent changed (or a workspace it produced), shown as folders you can open. A folder is a `Collapsible` whose `CollapsibleTrigger` renders a ghost `Button size="sm"`; its children nest in `CollapsibleContent` inside a `div className="ml-4 flex flex-col"`. A file is a ghost `Button` that calls `onSelect(path)`. Render nodes recursively. Rule: `.claude/skills/shadcn/rules/chat.md` → "A folder of files is nested Collapsibles, one folder per row, and a file is a Button". Official demo: `registry/examples/file-tree-demo.tsx` (nested data, selected file with `aria-current`). From a flat list of changed paths with diff stats: `snippets/changed-files-tree.tsx`.

Upstream previews use the base-rhea style; this repo renders the same composition with base-nova, so spacing/radius can differ slightly from the website screenshots.

| Need | Use instead |
|---|---|
| One file the agent read or edited | A Tool / `TraceLine` ("Read app/page.tsx"; `reference/ai-elements/tool/AI-GUIDE.md`) |
| Many reads/edits summarized under one heading | Chain of Thought (`reference/ai-elements/chain-of-thought/AI-GUIDE.md`) |
| App navigation tree (pages, projects) | Sidebar with `SidebarMenuSub` (`reference/components/sidebar/AI-GUIDE.md`) |
| The file's contents or diff | CodeBlock with `CodeBlockLine variant="added"/"removed"` next to the tree |
| A flat list of attachments the user uploaded | Attachment / `AttachmentGroup` |

## 4. Styling & customization

- **Rows.** Every row is `Button variant="ghost" size="sm" className="w-full justify-start font-normal"`. Icons get `size-4` from Button automatically; use `FolderIcon`/`FileIcon` from lucide-react (or `FolderOpenIcon` when open).
- **Chevron.** `ChevronRightIcon className="transition-transform group-data-panel-open/button:rotate-90"`: Button carries `group/button`, and Base UI sets `data-panel-open` on the Collapsible trigger while open (verified in `CollapsibleTriggerDataAttributes.d.ts`).
- **Open folder background.** Ghost Button paints `aria-expanded:bg-muted`; the demo cancels it with `aria-expanded:bg-transparent aria-expanded:hover:bg-muted dark:aria-expanded:hover:bg-muted/50` so open folders do not look selected. Keep that class.
- **Selection.** Selected file: `bg-accent text-accent-foreground` + `aria-current="true"`; keep one selected path in state at the tree root.
- **Indent.** `ml-4` per level on the children wrapper (not padding on each Button), so the hover background stays aligned with the label.
- **Per-file extras.** A diff stat or status can sit inside the file Button as plain text (`ml-auto text-xs text-muted-foreground tabular-nums`). Extra actions (open, revert) are separate Buttons next to the row, never inside it (migration prompt: "render them next to the Button, not inside it").
- **Initial state.** `defaultOpen` on folders (demo: all open). Open only the ancestors of the selected file with `defaultOpen={selected.startsWith(folder.path + "/")}`; controlled `open` + `onOpenChange` if an "Expand all" button must drive it.
- **Tokens.** `--muted`, `--foreground`, `--accent`, `--accent-foreground`, `--ring`. See `reference/theming/tokens.md`.

## 7. Pitfalls

- **Hand-rolled folder rows.** Symptom: rows not keyboard-operable or no `aria-expanded`. Cause: `div onClick` toggles. Fix: `CollapsibleTrigger render={<Button … />}`; Base UI wires `aria-expanded`/`aria-controls`.
- **`asChild` on the trigger.** Radix-era `CollapsibleTrigger asChild` does not exist; use `render` (`.claude/skills/shadcn/rules/base-vs-radix.md`, `reference/guides/radix-habits-to-avoid.guide.md`). If you render the trigger as a non-button element, add `nativeButton={false}`.
- **Buttons inside the trigger.** Symptom: invalid nested `<button>`, clicks toggling the folder. Fix: actions as siblings of the trigger.
- **Search can't find collapsed files.** Closed panels are unmounted by default. Add `hiddenUntilFound` to `CollapsibleContent` so browser find-in-page opens the folder (it overrides `keepMounted`).
- **Duplicate keys / folder merged wrongly.** Use the full `path` as key and identity, never `name` (two `page.tsx` files are common).
- **Using File Tree for one file.** `chat.md`: a single file the assistant read is still a `TraceLine`.
- **`"use client"`.** Selection state and handlers need it in Next.js; in Vite drop it.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/collapsible.json http://127.0.0.1:4319/r/button.json`. There is no `file-tree.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages: `@base-ui/react`, `class-variance-authority`, `cn`, `lucide-react` (icons).
- [ ] Tokens defined: `--muted`, `--foreground`, `--accent`, `--accent-foreground`, `--ring` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Next.js: `"use client"` on the tree component (state + `onClick`). Vite: no directive needed.
- [ ] Existing customized `components/ui/collapsible.tsx` and `button.tsx` were not overwritten; diff first (`reference/target-project-snippet.md`).
