# Chat — Dependencies (generated)

## Install offline from the local registry (preferred)

Start the local registry server from the reference repo (keep it running), then run the add command in the target project.
Items are self-contained. Identical existing files are skipped; the CLI asks before replacing a different existing file (default No; non-interactive runs skip it). Never pass `--overwrite` blindly; diff customized files.

```bash
node <REF_ROOT>/scripts/registry-serve.mjs
REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/bubble.json http://127.0.0.1:4319/r/button.json http://127.0.0.1:4319/r/code-block.json http://127.0.0.1:4319/r/dropdown-menu.json http://127.0.0.1:4319/r/empty.json http://127.0.0.1:4319/r/input-group.json http://127.0.0.1:4319/r/message-scroller.json http://127.0.0.1:4319/r/message.json http://127.0.0.1:4319/r/tooltip.json http://127.0.0.1:4319/r/trace.json http://127.0.0.1:4319/r/collapsible.json http://127.0.0.1:4319/r/input.json http://127.0.0.1:4319/r/textarea.json
```

PowerShell: `$env:REGISTRY_URL="http://127.0.0.1:4319/r"; npx shadcn add ...`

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
- `components/ui/collapsible.tsx`
- `components/ui/input.tsx`
- `components/ui/textarea.tsx`

Then install npm packages from the internal mirror:

```bash
npm install @base-ui/react @shadcn/react class-variance-authority cn lucide-react
```

## Used only by the official demos

Install these too if you reuse the demo code (forms, tables, charts, AI SDK, …):

```bash
npm install @ai-sdk/react @shadcn/helpers ai motion shiki streamdown
```
