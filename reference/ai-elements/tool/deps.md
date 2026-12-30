# Tool — Dependencies (generated)

## Install offline from the local registry (preferred)

```bash
npx shadcn add <REF_ROOT>/public/r/bubble.json <REF_ROOT>/public/r/button.json <REF_ROOT>/public/r/code-block.json <REF_ROOT>/public/r/item.json <REF_ROOT>/public/r/message.json <REF_ROOT>/public/r/sheet.json <REF_ROOT>/public/r/trace.json
```

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):

- `components/ui/bubble.tsx`
- `components/ui/button.tsx`
- `components/ui/code-block.tsx`
- `components/ui/item.tsx`
- `components/ui/message.tsx`
- `components/ui/sheet.tsx`
- `components/ui/trace.tsx`
- `registry/_support/lib/ai.ts`

Then install npm packages from the internal mirror:

```bash
npm install @ai-sdk/react @base-ui/react @shadcn/helpers ai class-variance-authority cn lucide-react
```
