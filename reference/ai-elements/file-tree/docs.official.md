# File Tree

The files the agent changed, as a folder tree.

Demo: `registry/examples/file-tree-demo.tsx`

File Tree is the files the agent changed, shown as folders you can open. A folder is a [Collapsible](../../components/collapsible/docs.official.md). A file is a [Button](../../components/button/docs.official.md). For a single file the agent read or edited, use a [Tool](../tool/docs.official.md) line instead.

## Installation

File Tree is built with the [Collapsible](../../components/collapsible/docs.official.md) and [Button](../../components/button/docs.official.md) components.

**Command**

```bash
npx shadcn@latest add collapsible button
```

**Manual**

1. Install the required shadcn/ui dependencies:

```bash
npx shadcn@latest add collapsible button
```

2. Copy and paste the following code into your project.

Source: `components/ui/collapsible.tsx`

3. Update the import paths to match your project setup.

## Usage

Render nodes recursively. Nest each folder's children in its `CollapsibleContent`.

```tsx showLineNumbers
if (node.type === "folder") {
  return (
    <Collapsible defaultOpen>
      <CollapsibleTrigger
        render={
          <Button variant="ghost" size="sm" className="w-full justify-start" />
        }
      >
        <ChevronRightIcon className="transition-transform group-data-panel-open/button:rotate-90" />
        <FolderIcon />
        {node.name}
      </CollapsibleTrigger>
      <CollapsibleContent>
        <div className="ml-4 flex flex-col">
          {node.children.map((child) => (
            <FileTreeNode key={child.path} node={child} />
          ))}
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
```

```tsx showLineNumbers
<Button
  variant="ghost"
  size="sm"
  className="w-full justify-start"
  onClick={() => onSelect(node.path)}
>
  <FileIcon />
  {node.name}
</Button>
```

See [Collapsible](../../components/collapsible/docs.official.md).

## Migrating from AI SDK Elements

If you added File Tree from [AI SDK Elements](https://elements.ai-sdk.dev), your project has a `components/ai-elements/file-tree.tsx` wrapper. Paste this prompt into your coding agent to rebuild it on Collapsible and Button. Every export keeps its name and props, so the code that uses it keeps working.

```txt title="Prompt" prompt
Migrate components/ai-elements/file-tree.tsx from AI SDK Elements to the shadcn/ui Collapsible and Button components.

Keep every export, with the same name and props, so the code that imports it keeps working. Only change how each part renders.

1. Install the components: npx shadcn@latest add collapsible button
2. Read https://ui.shadcn.com/docs/ai-elements/base/file-tree.md and build File Tree the same way.
3. Rebuild each part:
   - FileTreeFolder renders a Collapsible. Its trigger is a CollapsibleTrigger with render={<Button variant="ghost" size="sm" className="w-full justify-start" />}, and its children go in a CollapsibleContent.
   - FileTreeFile renders a Button with variant="ghost" and size="sm" that calls onSelect with its path. If a file has FileTreeActions, render them next to the Button, not inside it.
   - Keep FileTree with its expanded and selection state, and keep FileTreeIcon, FileTreeName and FileTreeActions as they are.
4. Remove the imports the file no longer uses.
5. Run the type checker and fix any errors.
```
