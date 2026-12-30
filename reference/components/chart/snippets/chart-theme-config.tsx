"use client"

import { Pie, PieChart } from "recharts"

import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"

/**
 * Category data: each row carries its own fill pointing at a config key, and the
 * category field ("plan") is passed as nameKey so tooltip and legend resolve labels.
 */
const data = [
  { plan: "free", users: 540, fill: "var(--color-free)" },
  { plan: "pro", users: 310, fill: "var(--color-pro)" },
  { plan: "team", users: 120, fill: "var(--color-team)" },
]

/**
 * `color` = one value for both themes. `theme` = separate light/dark values;
 * ChartStyle emits them under `[data-chart=…]` and `.dark [data-chart=…]`,
 * so dark mode must be class-based (`.dark` on an ancestor).
 * A key with only a label (users) names the value in the tooltip.
 */
const config = {
  users: { label: "Users" },
  free: { label: "Free", color: "var(--chart-3)" },
  pro: { label: "Pro", theme: { light: "var(--chart-1)", dark: "var(--chart-2)" } },
  team: { label: "Team", color: "var(--primary)" },
} satisfies ChartConfig

export default function ChartThemeConfig() {
  return (
    <ChartContainer config={config} className="mx-auto aspect-square max-h-72">
      <PieChart>
        <ChartTooltip
          cursor={false}
          content={<ChartTooltipContent nameKey="plan" hideLabel />}
        />
        <Pie data={data} dataKey="users" nameKey="plan" innerRadius={56} />
        <ChartLegend
          content={<ChartLegendContent nameKey="plan" />}
          className="flex-wrap gap-2"
        />
      </PieChart>
    </ChartContainer>
  )
}
