---
component: chart
category: Data display
primitive: none
related: [card, select, toggle-group, tabs, data-table]
authored: true
---

# Chart — AI Guide

> Non-official guidance. Official docs (`docs.official.md`) and API (`api.md`) take precedence.
> Files: [docs.official.md](docs.official.md) · [api.md](api.md) · [examples.md](examples.md) · [deps.md](deps.md) · source `components/ui/chart.tsx`

## 1. When to use

Use **Chart** for themed data visualizations built with **Recharts** (`recharts` **3.8.0** here). shadcn does not wrap Recharts: you compose `BarChart`, `Area`, `XAxis`, … directly and add only the shadcn pieces you need: `ChartContainer` (sizing, theme variables, Recharts restyling), `ChartTooltip` + `ChartTooltipContent`, `ChartLegend` + `ChartLegendContent`, and a typed `ChartConfig` (labels, icons, colors).

The quickest start is a ready chart: **70 charts** listed in `reference/charts/INDEX.md` (`registry/charts/chart-{area,bar,line,pie,radar,radial,tooltip}-*.tsx`). They are adapted from the Radix-based **new-york-v4** style (each file starts with a comment saying so) and compile against this Base UI set. Only two use a Select, and both needed Base UI fixes kept as overrides in `scripts/sync/overrides/registry/charts/`: `registry/charts/chart-area-interactive.tsx` and `registry/charts/chart-pie-interactive.tsx` (see Pitfalls for what they still lack).

| Need | Use instead |
|---|---|
| A single KPI number with a delta | Card + Badge (`registry/blocks/dashboard-01/components/section-cards.tsx`) |
| Progress toward a goal | Progress, or a radial chart (`registry/charts/chart-radial-text.tsx`) |
| Exact values users must read or export | Table / Data Table (optionally next to the chart) |
| Inline sparkline in a table cell | a tiny `ChartContainer` with axes hidden, or plain SVG |

Official demos: `registry/examples/chart-demo.tsx`, the step-by-step build `chart-example.tsx` → `chart-example-grid.tsx` → `chart-example-axis.tsx` → `chart-example-tooltip.tsx` → `chart-example-legend.tsx`, `chart-tooltip.tsx` (tooltip variants), `chart-rtl.tsx`; all variants in `registry/showcase/chart-example.tsx`. In a dashboard: `registry/blocks/dashboard-01/components/chart-area-interactive.tsx` (ToggleGroup on wide cards, Select on narrow, container queries).

## 2. Anatomy

```text
ChartConfig (object, satisfies ChartConfig)   { [key]: { label?, icon?, color? | theme?: { light, dark } } }
ChartContainer config={…}                     div[data-slot=chart][data-chart=<id>] + ChartStyle + ResponsiveContainer
└── <Recharts chart> (BarChart, AreaChart, LineChart, PieChart, RadarChart, RadialBarChart)
    ├── CartesianGrid / XAxis / YAxis / PolarGrid …   plain Recharts
    ├── ChartTooltip content={<ChartTooltipContent … />}   = Recharts Tooltip + shadcn content
    ├── ChartLegend content={<ChartLegendContent … />}     = Recharts Legend + shadcn content
    └── Bar / Area / Line / Pie …  fill / stroke = "var(--color-<key>)"
```

- **Config keys are the link.** For each key with `color` or `theme`, `ChartStyle` writes `--color-<key>` scoped to `[data-chart=<id>]` (and `.dark [data-chart=<id>]` for `theme.dark`). Marks reference `var(--color-desktop)`; tooltip and legend look up `label` / `icon` by the series `dataKey` / `name`, or by the field named in `nameKey` / `labelKey`.
- `ChartContainer` props: `config` (required), `id` (stable chart id; otherwise `useId`), `initialDimension` (default `{ width: 320, height: 200 }`, the size before the first measurement), plus div props.
- Exports (`api.md`): `ChartContainer`, `ChartTooltip`, `ChartTooltipContent`, `ChartLegend`, `ChartLegendContent`, `ChartStyle`, type `ChartConfig`.

## 3. Patterns

**Chart in a card.** Card header for title/description, `ChartContainer` with an explicit height in `CardContent`, grid + axis + tooltip + legend. Snippet: `snippets/chart-card.tsx`; official `registry/examples/chart-example-legend.tsx` and most `registry/charts/*` files.

**Tooltip variants.** `indicator` `"dot"` (default) | `"line"` | `"dashed"`; `hideLabel`, `hideIndicator`; `labelKey` / `nameKey` to resolve labels from another config/data key; `labelFormatter` and `formatter` for custom text; `labelClassName`; `color` to force the indicator color. Official: `registry/examples/chart-tooltip.tsx`, `registry/charts/chart-tooltip-*.tsx` (formatter, icons, label formatter, advanced).

**Category charts (pie, radial, per-bar colors).** Put a `fill: "var(--color-<category>)"` on each data row, add each category to the config, and pass `nameKey="<category field>"` to the tooltip/legend content so labels resolve. Snippet: `snippets/chart-theme-config.tsx`; official `registry/charts/chart-pie-donut.tsx`, `chart-pie-legend.tsx`, `chart-bar-mixed.tsx`.

**Interactive range / series switcher.** Keep the filter in state and slice the data; drive it from a ToggleGroup (wide) or a Base UI Select with `items` (narrow). Snippet: `snippets/metric-trend-chart.tsx`; official `registry/blocks/dashboard-01/components/chart-area-interactive.tsx`, `registry/charts/chart-bar-interactive.tsx`, `chart-line-interactive.tsx`.

**Initial tooltip.** `defaultIndex` on `ChartTooltip` shows a tooltip on first render (Recharts v3; initial state only, `docs.official.md` → Updating to Recharts v3). Used in `registry/charts/chart-tooltip-default.tsx`.

## 4. Styling & customization

- **Size.** The container defaults to `aspect-video`. Always give it a measurable size: `className="h-64 w-full"`, `min-h-[200px] w-full`, or `aspect-auto h-[250px] w-full` (to cancel the aspect ratio). Pies/radials: `mx-auto aspect-square max-h-[250px]`.
- **Theme tokens.** `--chart-1` … `--chart-5` in `app/globals.css`. In this repo (base-nova, neutral) they are **grayscale** and identical in light and dark (`oklch(0.87 0 0)` … `oklch(0.269 0 0)`, `reference/theming/tokens.md`); the colored values in `docs.official.md` are the upstream defaults. Change them in the theme, not per chart. `dashboard-01` uses `var(--primary)` for its series.
- **Color formats.** Config `color` accepts `var(--chart-2)`, hex, `hsl(…)`, `oklch(…)`. With Recharts v3 and Tailwind v4 tokens, write `var(--chart-1)`, not `hsl(var(--chart-1))`.
- **Per-theme colors.** `theme: { light: "…", dark: "…" }` instead of `color` (TypeScript forbids both). Dark values apply under `.dark`, so the app must use class-based dark mode (`reference/guides/dark-mode/`).
- **Using colors.** Marks: `fill="var(--color-desktop)"`; data rows: `fill: "var(--color-chrome)"`; Tailwind: `className="fill-(--color-desktop)"` on `LabelList`; gradients: `stopColor` with the same variable.
- **Built-in restyling.** `ChartContainer` maps Recharts defaults to tokens: grid/reference/polar lines `#ccc` → `stroke-border`, axis tick text → `fill-muted-foreground`, tooltip cursor → `fill-muted` / `stroke-border`, radial background → `fill-muted`, white dot/sector strokes → transparent, focus outlines hidden on layers.
- **Tooltip surface.** `bg-background`, `border-border/50`, `shadow-xl`, `text-xs`, values in `font-mono tabular-nums` with `toLocaleString()`. Override via `className` on `ChartTooltipContent`.
- **Legend.** `ChartLegendContent` adds `pt-3` (or `pb-3` for top legends, from Recharts `verticalAlign`); `hideIcon` hides config icons. Wrap long legends with `className="flex-wrap gap-2"`.
- **RTL.** `components/ui-rtl/chart.tsx`, demo `registry/examples/chart-rtl.tsx`.

## 5. Extending

- **Domain wrappers.** Wrap a chart type once (`RevenueChart`, `MetricTrendChart`) taking data + a `ChartConfig`, and derive series from the config keys. Snippet: `snippets/metric-trend-chart.tsx` (generic area chart with a Base UI Select range picker and per-instance gradient ids).
- **Shared config.** `ChartConfig` is decoupled from data: export one config per metric family and reuse it across charts so colors and labels stay consistent.
- **Icons in tooltip/legend.** `icon: SomeLucideIcon` in the config replaces the indicator dot (`registry/charts/chart-tooltip-icons.tsx`, `chart-area-icons.tsx`).
- **Custom tooltip markup.** Pass `formatter` to `ChartTooltipContent` (it then renders your node per item) or your own component to `ChartTooltip`; call nothing from `chart.tsx` that is not exported (the `useChart` hook is internal).
- **Edit the ui file** only for global changes (tooltip surface, legend layout). Keep marks and axes in your chart files.

## 6. Accessibility

- Add `accessibilityLayer` to the Recharts chart component; per `docs.official.md` → Accessibility it adds keyboard access and screen reader support. In `registry/charts/` the bar, line, area and tooltip charts set it; the pie, radar and radial charts (and `chart-area-interactive.tsx`) do not, so add it when you copy those.
- Give the chart a visible title/description (Card header) and, for important numbers, a text summary or table next to it. Color alone must not carry meaning, which matters even more because the repo's chart tokens are grayscale.
- Do not hide essential values in hover-only tooltips; show totals or deltas as text (e.g. in `CardFooter`, as the bundled charts do).
- Respect reduced motion if you add custom animations; Recharts series accept an isAnimationActive prop (set it to false to disable their animation).

## 7. Pitfalls

- **Chart renders 0×0 or jumps.** Cause: `ChartContainer` has no height in a flex/grid parent. Fix: `h-*`, `min-h-*` or `aspect-*` on the container (`docs.official.md` → Updating to Recharts v3).
- **All series look the same gray.** Cause: the installed `--chart-1..5` are neutral grays. Fix: set colored `--chart-*` values in the theme (or use `--primary` with different opacities), not raw colors per chart.
- **`hsl(var(--chart-1))`.** Symptom: black/transparent marks. Cause: tokens are full `oklch(…)` colors. Fix: `var(--chart-1)`.
- **Legend shows color squares without text.** Cause: `ChartLegendContent` prints only `config[key].label`; the key is missing or differs from the series `dataKey`. Fix: add the key to the config, or pass `nameKey`.
- **Tooltip label/name wrong for category data.** Fix: `nameKey="browser"` (or your category field) and `labelKey` when the label should come from a config entry (`docs.official.md` → Tooltip → Custom).
- **Recharts v2 code.** `layout` on `<Bar>` when the parent `BarChart` sets it, or persistent active shapes via tooltip state, break on v3. Fix: follow `docs.official.md` → Updating to Recharts v3.
- **Adapted interactive charts still lack Select `items`.** The overrides for `chart-area-interactive.tsx` and `chart-pie-interactive.tsx` make `onValueChange` null-safe (`value ?? default`), but neither passes `items` to `Select`, so per Base UI `SelectValue` renders the raw value (`90d`, `january`) instead of the label; the pie variant also renders `SelectItem`s without a `SelectGroup`. Fix when copying: add `items` (and `SelectGroup`) as in `snippets/metric-trend-chart.tsx` (`.claude/skills/shadcn/rules/base-vs-radix.md` → Select).
- **Duplicate gradient ids.** Two charts with `id="fillDesktop"` gradients on one page share the first definition. Fix: per-instance ids (sanitize `useId`, as the snippet does).
- **Server Components.** `chart.tsx` is `"use client"`; Recharts needs the DOM. Fetch data in a server parent and pass it down; in Vite nothing changes.
- **Remote data or fonts in demos.** All bundled charts use inline data; keep it local offline.

## 8. Offline integration checklist

- [ ] Install: `node <REF_ROOT>/scripts/registry-serve.mjs`, then in the target project `REGISTRY_URL=http://127.0.0.1:4319/r npx shadcn add http://127.0.0.1:4319/r/chart.json`. Every chart in `registry/charts/` imports Card, so add `card.json`; the two interactive ones also need `select.json` (and `toggle-group.json` for the dashboard version). Manual fallback: [deps.md](deps.md).
- [ ] Copy a chart from `registry/charts/` (index: `reference/charts/INDEX.md`) into the target's components folder; its imports already point at `@/components/ui/*`.
- [ ] Packages from the npm mirror: `recharts` (3.8.0 here; v3 required by this `chart.tsx`), `cn`; charts with icons add `lucide-react`.
- [ ] Tokens `--chart-1` … `--chart-5` (plus `--border`, `--muted`, `--muted-foreground`, `--background`, `--foreground`) in the target CSS for `:root` and `.dark` (`reference/theming/tokens.md`); class-based dark mode if you use `theme` configs.
- [ ] No provider required.
- [ ] Existing customized `components/ui/chart.tsx` in the target was not overwritten (diff first; `reference/target-project-snippet.md`).
