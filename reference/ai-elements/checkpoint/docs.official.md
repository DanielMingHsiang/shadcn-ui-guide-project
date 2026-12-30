# Checkpoint

Marks a point in the conversation you can return to.

Demo: `registry/examples/checkpoint-demo.tsx`

Checkpoint is a point in the conversation you can return to. It is a [Marker](../../components/marker/docs.official.md) after a turn, with a Restore button. Restore keeps that turn and drops every message after it.

## Installation

Checkpoint is built with the [Marker](../../components/marker/docs.official.md) and [Button](../../components/button/docs.official.md) components.

**Command**

```bash
npx shadcn@latest add marker button
```

**Manual**

1. Install the required shadcn/ui dependencies:

```bash
npx shadcn@latest add marker button
```

2. Copy and paste the following code into your project.

Source: `components/ui/marker.tsx`

3. Update the import paths to match your project setup.

## Usage

Render a marker after the turn, with a button that restores it.

```tsx showLineNumbers
<Marker variant="separator">
  <MarkerContent className="inline-flex items-center gap-2">
    {label}
    <Button size="xs" variant="outline" onClick={restore}>
      Restore
    </Button>
  </MarkerContent>
</Marker>
```

See [Marker](../../components/marker/docs.official.md).

## AI SDK

Restore replaces the thread with the messages up to and including that turn. Every later turn is removed. Send a new message to continue from there.

```tsx showLineNumbers
const index = messages.findIndex((message) => message.id === messageId)
setMessages(messages.slice(0, index + 1))
```

## AI SDK Helper

To script a checkpoint with [`createChat`](../../guides/helpers/ai-sdk.official.md), write it as a data part on the agent's turn. Send the same `id` again only when you mean to update that checkpoint.

```ts showLineNumbers
const chat = createChat()
  .user("Rename the button component to action.")
  .assistant(({ writer }) => {
    writer.text("Renamed Button to Action in components/ui/button.tsx.")
    writer.data({
      type: "data-checkpoint",
      id: "rename",
      data: { label: "Button renamed" },
    })
  })
  .user("Update the docs to match.")
  .assistant(({ writer }) => {
    writer.text("Updated the Button page to say Action.")
  })
```

## Migrating from AI SDK Elements

If you added Checkpoint from [AI SDK Elements](https://elements.ai-sdk.dev), your project has a `components/ai-elements/checkpoint.tsx` wrapper. Paste this prompt into your coding agent to rebuild it on Marker and Button. Every export keeps its name and props, so the code that uses it keeps working.

```txt title="Prompt" prompt
Migrate components/ai-elements/checkpoint.tsx from AI SDK Elements to the shadcn/ui Marker and Button components.

Keep every export, with the same name and props, so the code that imports it keeps working. Only change how each part renders.

1. Install the components: npx shadcn@latest add marker button
2. Read https://ui.shadcn.com/docs/ai-elements/base/checkpoint.md and build Checkpoint the same way.
3. Rebuild each part:
   - Checkpoint renders a Marker with variant="separator" and a MarkerContent, instead of a Separator.
   - CheckpointIcon renders a MarkerIcon.
   - CheckpointTrigger renders a Button with size="xs" and variant="outline", like "Restore". Keep its tooltip prop on the Tooltip.
4. Remove the imports the file no longer uses.
5. Run the type checker and fix any errors.
```
