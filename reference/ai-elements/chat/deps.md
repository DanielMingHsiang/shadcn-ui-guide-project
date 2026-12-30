# Chat — Dependencies (generated)

## Install offline from the local registry (preferred)

```bash
npx shadcn add <REF_ROOT>/public/r/bubble.json <REF_ROOT>/public/r/button.json <REF_ROOT>/public/r/code-block.json <REF_ROOT>/public/r/dropdown-menu.json <REF_ROOT>/public/r/empty.json <REF_ROOT>/public/r/input-group.json <REF_ROOT>/public/r/message-scroller.json <REF_ROOT>/public/r/message.json <REF_ROOT>/public/r/tooltip.json <REF_ROOT>/public/r/trace.json
```

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):

- `components/ui/bubble.tsx`
- `components/ui/button.tsx`
- `components/ui/code-block.tsx`
- `components/ui/dropdown-menu.tsx`
- `components/ui/empty.tsx`
- `components/ui/input-group.tsx`
- `components/ui/message-scroller.tsx`
- `components/ui/message.tsx`
- `components/ui/tooltip.tsx`
- `components/ui/trace.tsx`
- `hooks/use-highlighted-code.ts`
- `lib/highlighter.tsx`
- `registry/_support/components/markdown.tsx`
- `registry/_support/lib/ai.ts`
- `registry/_support/lib/message-animations.ts`

Then install npm packages from the internal mirror:

```bash
npm install @ai-sdk/react @base-ui/react @shadcn/helpers @shadcn/react ai class-variance-authority cn lucide-react motion shiki streamdown
```
