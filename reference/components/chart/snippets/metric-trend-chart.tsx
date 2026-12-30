"use client"

import * as React from "react"
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts"

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

type Point = { date: string } & Record<string, number | string>

const ranges = [
  { label: "Last 90 days", value: "90" },
  { label: "Last 30 days", value: "30" },
  { label: "Last 7 days", value: "7" },
]

/**
 * Domain wrapper: callers pass data + a ChartConfig whose keys are the series.
 * The range picker is a Base UI Select: `items` makes SelectValue render the label
 * (without it the trigger shows the raw value, e.g. "90"), and onValueChange may
 * receive null, so guard it.
 */
export function MetricTrendChart({
  title,
  data,
  config,
}: {
  title: string
  data: Point[]
  config: ChartConfig
}) {
  const [range, setRange] = React.useState("90")
  // useId output can contain characters that break url(#…) references; keep [\w-] only.
  const id = `trend${React.useId().replace(/[^\w-]/g, "")}`
  const series = Object.keys(config)
  const visible = data.slice(-Number(range))

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{ranges.find((r) => r.value === range)?.label}</CardDescription>
        <CardAction>
          <Select
            items={ranges}
            value={range}
            onValueChange={(value) => {
              if (value !== null) setRange(value)
            }}
          >
            <SelectTrigger size="sm" className="w-36" aria-label="Time range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent align="end">
              <SelectGroup>
                {ranges.map((r) => (
                  <SelectItem key={r.value} value={r.value}>
                    {r.label}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config} className="aspect-auto h-60 w-full">
          <AreaChart accessibilityLayer data={visible} margin={{ left: 12, right: 12 }}>
            <defs>
              {series.map((key) => (
                // ids must be unique per page when several charts render the same series
                <linearGradient key={key} id={`${id}-${key}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={`var(--color-${key})`} stopOpacity={0.6} />
                  <stop offset="95%" stopColor={`var(--color-${key})`} stopOpacity={0.05} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey="date"
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tickFormatter={(value: string) => value.slice(5)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dot" labelFormatter={(v) => `${v}`} />}
            />
            {series.map((key) => (
              <Area
                key={key}
                dataKey={key}
                type="natural"
                stroke={`var(--color-${key})`}
                fill={`url(#${id}-${key})`}
                stackId="a"
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </CardContent>
    </Card>
  )
}

const demoData: Point[] = Array.from({ length: 90 }, (_, i) => {
  const d = new Date(Date.UTC(2024, 3, 1 + i))
  return {
    date: d.toISOString().slice(0, 10),
    signups: 40 + ((i * 17) % 60),
    upgrades: 10 + ((i * 7) % 25),
  }
})

export default function MetricTrendChartDemo() {
  return (
    <MetricTrendChart
      title="Growth"
      data={demoData}
      config={{
        signups: { label: "Signups", color: "var(--chart-2)" },
        upgrades: { label: "Upgrades", color: "var(--chart-4)" },
      }}
    />
  )
}
