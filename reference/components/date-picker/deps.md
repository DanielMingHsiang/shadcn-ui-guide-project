# Date Picker — Dependencies (generated)

## Install offline from the local registry (preferred)

Start the local registry server from the reference repo (keep it running), then run the add command in the target project.
Items are self-contained. Identical existing files are skipped; the CLI asks before replacing a different existing file (default No; non-interactive runs skip it). Never pass `--overwrite` blindly; diff customized files.

```bash
node <REF_ROOT>/scripts/registry-serve.mjs
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/button.json http://127.0.0.1:4319/r/calendar.json http://127.0.0.1:4319/r/field.json http://127.0.0.1:4319/r/input-group.json http://127.0.0.1:4319/r/input.json http://127.0.0.1:4319/r/popover.json http://127.0.0.1:4319/r/label.json http://127.0.0.1:4319/r/separator.json http://127.0.0.1:4319/r/textarea.json
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add ...`

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):

- `components/ui/button.tsx`
- `components/ui/calendar.tsx`
- `components/ui/field.tsx`
- `components/ui/input-group.tsx`
- `components/ui/input.tsx`
- `components/ui/popover.tsx`
- `components/ui/label.tsx`
- `components/ui/separator.tsx`
- `components/ui/textarea.tsx`

Then install npm packages from the internal mirror:

```bash
npm install @base-ui/react class-variance-authority cn lucide-react react-day-picker
```

## Used only by the official demos

Install these too if you reuse the demo code (forms, tables, charts, AI SDK, …):

```bash
npm install chrono-node date-fns
```
