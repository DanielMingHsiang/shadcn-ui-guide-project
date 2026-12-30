---
component: item
category: Data display
primitive: "@base-ui/react/use-render"
related: [card, field, avatar, empty, dropdown-menu, separator]
authored: true
---

# Item — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/item.tsx`

## 1. When to use

Use **Item** for one row of content: media (icon, avatar, image) + title + description + actions. Group rows with `ItemGroup` (it renders `role="list"`) and separate them with `ItemSeparator`. Typical uses: member lists, notification rows, settings entries that link somewhere, file lists, rich options inside a dropdown. `Item` is built with Base UI `useRender`, so `render` turns the whole row into a link.

Composition (`docs.official.md`): `ItemGroup` › `Item` › `ItemHeader` / `ItemMedia` / `ItemContent` (› `ItemTitle`, `ItemDescription`) / `ItemActions` / `ItemFooter`.

| Need | Use instead |
|---|---|
| A form control with label, help text and error (checkbox, input, switch rows) | Field (official "Item vs Field" note) |
| A larger standalone surface with header/footer | Card |
| Sortable, filterable records with columns | Table / Data Table |
| "No items" state | Empty |
| Selectable options with keyboard navigation | Select, Combobox, Command, DropdownMenu (Item can be the content of a menu item) |

Official demos: `registry/examples/item-demo.tsx`, `item-variant.tsx`, `item-size.tsx`, `item-icon.tsx`, `item-avatar.tsx`, `item-image.tsx`, `item-group.tsx`, `item-header.tsx`, `item-link.tsx`, `item-dropdown.tsx`; all variants in `registry/showcase/item-example.tsx`.

## 4. Styling & customization

- **Variant.** `variant`: `default` (transparent border), `outline` (`border-border`), `muted` (`bg-muted/50`) (`registry/examples/item-variant.tsx`).
- **Size.** `size`: `default`, `sm`, `xs`. In the installed file `default` and `sm` have identical padding; `sm` and `xs` still matter because `ItemGroup` tightens its gap (`has-data-[size=sm]:gap-2.5`, `has-data-[size=xs]:gap-2`) and `ItemMedia variant="image"` / `ItemDescription` shrink via `group-data-[size=…]/item:`. `xs` drops its padding inside a dropdown (`in-data-[slot=dropdown-menu-content]:p-0`).
- **Media.** `ItemMedia` `variant`: `default`, `icon` (sizes unsized SVGs to `size-4`), `image` (`size-10` box, `object-cover` on the img). There is no `avatar` variant in the installed file: put an `Avatar` inside a default `ItemMedia` (`registry/examples/item-avatar.tsx`). Media aligns to the top automatically when a description is present.
- **Text clamping.** `ItemTitle` is `line-clamp-1`, `ItemDescription` is `line-clamp-2`; override with `className="line-clamp-none"` for full text.
- **Links.** `render={<a href="…" />}` applies hover (`[a]:hover:bg-muted`) and focus-ring styles to the anchor (`registry/examples/item-link.tsx`). For Next.js pass `render={<Link href="…" />}` from `next/link`; in Vite use your router's link (e.g. React Router `Link`) the same way.
- **Header/footer rows.** `ItemHeader` / `ItemFooter` are `basis-full` rows (the Item is `flex-wrap`), e.g. a full-width image above the content (`registry/examples/item-header.tsx`).
- **State selectors / slots.** `useRender` state becomes attributes: `data-slot="item"`, `data-variant`, `data-size`. Parts: `item-media` (+ `data-variant`), `item-content`, `item-title`, `item-description`, `item-actions`, `item-header`, `item-footer`, `item-group`, `item-separator`.
- **Tokens.** `--border`, `--muted`, `--muted-foreground`, `--ring`, `--primary` (description link hover) (`reference/theming/tokens.md`).
- **RTL.** `components/ui-rtl/item.tsx`, demo `registry/examples/item-rtl.tsx`.

## 7. Pitfalls

- **`asChild` for a link row.** Symptom: `<a>` nested inside a `div`, hover/focus styles on the wrong element. Fix: `render={<a href="/x" />}` (`.claude/skills/shadcn/rules/base-vs-radix.md` lists Item among the `render` components).
- **Adding `nativeButton` to Item.** Item is `useRender`, not a Base UI Button; it has no `nativeButton` prop. Rendering it as a `<button>` is fine; just pass `render={<button type="button" />}`.
- **List semantics.** `ItemGroup` has `role="list"` but `Item` has no `listitem` role. Symptom: a11y audits flag "list without listitems". Fix: add `role="listitem"` on each Item in a group (as `registry/examples/item-image.tsx` does).
- **Using `ItemMedia variant="avatar"`** from the docs prose. It is not in `itemMediaVariants` (TypeScript error). Fix: default `ItemMedia` + `Avatar`.
- **Interactive controls inside a link Item.** Buttons in `ItemActions` of an Item rendered as `<a>` create nested interactive content. Fix: keep the Item a `div` and make only the title a link, or move actions out.
- **Form rows built with Item.** Checkbox/switch rows need label association and error state. Fix: Field + `FieldContent` (`reference/components/field/AI-GUIDE.md`).
- **`next/image` in `ItemMedia`.** `registry/examples/item-image.tsx` imports `next/image`; in Vite replace it with a plain `<img>` (the `image` variant already sizes it).

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/item.json` (pulls `separator`). Demos also use `avatar.json`, `button.json`, `dropdown-menu.json`. Manual fallback: [deps.md](deps.md).
- [ ] Packages from the npm mirror: `@base-ui/react` (`useRender`, `mergeProps`, Separator), `class-variance-authority`, `cn`; demos add `lucide-react` and `next` (for `next/image`).
- [ ] Tokens `--border`, `--muted`, `--muted-foreground`, `--ring`, `--primary` (`reference/theming/tokens.md`).
- [ ] No provider required.
- [ ] Existing customized `components/ui/item.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
