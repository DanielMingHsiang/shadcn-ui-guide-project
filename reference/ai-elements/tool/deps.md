# Tool — Dependencies (generated)

## Install offline from the local registry (preferred)

Start the local registry server from the reference repo (keep it running), then run the add command in the target project.
Items are self-contained; existing files in the target are skipped, never overwritten (no `--overwrite`).

```bash
node <REF_ROOT>/scripts/registry-serve.mjs
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/bubble.json http://127.0.0.1:4319/r/button.json http://127.0.0.1:4319/r/code-block.json http://127.0.0.1:4319/r/item.json http://127.0.0.1:4319/r/message.json http://127.0.0.1:4319/r/sheet.json http://127.0.0.1:4319/r/trace.json
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add ...`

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
