# Typography — Dependencies (generated)

## Install offline from the local registry (preferred)

Start the local registry server from the reference repo (keep it running), then run the add command in the target project.
Items are self-contained; existing files in the target are skipped, never overwritten (no `--overwrite`).

```bash
node <REF_ROOT>/scripts/registry-serve.mjs
# no local registry item for this entry; use manual copy below
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add ...`

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):


Then install npm packages from the internal mirror:

```bash
# no npm packages beyond react
```

## Used only by the official demos

Install these too if you reuse the demo code (forms, tables, charts, AI SDK, …):

```bash
npm install @base-ui/react cn lucide-react
```
