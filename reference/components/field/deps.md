# Field — Dependencies (generated)

## Install offline from the local registry (preferred)

```bash
npx shadcn add <REF_ROOT>/public/r/field.json
```

## Manual copy (fallback)

Copy these files into the same paths in the target project (do not overwrite existing files without diffing):

- `components/ui/button.tsx`
- `components/ui/checkbox.tsx`
- `components/ui/field.tsx`
- `components/ui/input.tsx`
- `components/ui/radio-group.tsx`
- `components/ui/select.tsx`
- `components/ui/slider.tsx`
- `components/ui/switch.tsx`
- `components/ui/textarea.tsx`
- `registry/_support/components/language-selector.tsx`

Then install npm packages from the internal mirror:

```bash
npm install @base-ui/react class-variance-authority cn lucide-react
```
