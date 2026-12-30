# Input Group — Dependencies (generated)

## Install offline from the local registry (preferred)

Start the local registry server from the reference repo (keep it running), then run the add command in the target project.
Items are self-contained; existing files in the target are skipped, never overwritten (no `--overwrite`).

```bash
node <REF_ROOT>/scripts/registry-serve.mjs
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/input-group.json
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add ...`

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):

- `components/ui/button-group.tsx`
- `components/ui/button.tsx`
- `components/ui/card.tsx`
- `components/ui/dropdown-menu.tsx`
- `components/ui/field.tsx`
- `components/ui/input-group.tsx`
- `components/ui/input.tsx`
- `components/ui/kbd.tsx`
- `components/ui/label.tsx`
- `components/ui/popover.tsx`
- `components/ui/spinner.tsx`
- `components/ui/textarea.tsx`
- `components/ui/tooltip.tsx`
- `registry/_support/components/language-selector.tsx`
- `registry/_support/hooks/use-copy-to-clipboard.ts`

Then install npm packages from the internal mirror:

```bash
npm install @base-ui/react @tabler/icons-react class-variance-authority cn lucide-react react-textarea-autosize sonner
```
