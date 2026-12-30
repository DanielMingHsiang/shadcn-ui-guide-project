# Drawer — Dependencies (generated)

## Install offline from the local registry (preferred)

Start the local registry server from the reference repo (keep it running), then run the add command in the target project.
Items are self-contained; existing files in the target are skipped, never overwritten (no `--overwrite`).

```bash
node <REF_ROOT>/scripts/registry-serve.mjs
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/drawer.json
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add ...`

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):

- `components/ui/badge.tsx`
- `components/ui/button.tsx`
- `components/ui/dialog.tsx`
- `components/ui/drawer.tsx`
- `components/ui/field.tsx`
- `components/ui/input.tsx`
- `components/ui/label.tsx`
- `components/ui/radio-group.tsx`
- `hooks/use-mobile.ts`
- `registry/_support/components/language-selector.tsx`
- `registry/_support/hooks/use-media-query.tsx`

Then install npm packages from the internal mirror:

```bash
npm install @base-ui/react class-variance-authority cn lucide-react sonner
```
