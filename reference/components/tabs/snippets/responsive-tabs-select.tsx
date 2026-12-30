"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const views = [
  { label: "Outline", value: "outline" },
  { label: "Past performance", value: "past-performance", count: 3 },
  { label: "Key personnel", value: "key-personnel", count: 2 },
]

/**
 * Select on small screens, TabsList from md up — both bound to ONE controlled value.
 * (registry/blocks/dashboard-01 shows the layout but gives each its own defaultValue.)
 */
export default function ResponsiveTabsSelect() {
  const [view, setView] = React.useState("outline")

  return (
    <Tabs value={view} onValueChange={(value) => setView(String(value))} className="w-full">
      <div className="flex items-center">
        <Label htmlFor="view-selector" className="sr-only">
          View
        </Label>
        <Select
          items={views}
          value={view}
          onValueChange={(value) => {
            if (value) setView(value)
          }}
        >
          <SelectTrigger id="view-selector" size="sm" className="w-fit md:hidden">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              {views.map((v) => (
                <SelectItem key={v.value} value={v.value}>
                  {v.label}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
        <TabsList className="hidden md:flex">
          {views.map((v) => (
            <TabsTrigger key={v.value} value={v.value}>
              {v.label}
              {v.count ? <Badge variant="secondary">{v.count}</Badge> : null}
            </TabsTrigger>
          ))}
        </TabsList>
      </div>
      {views.map((v) => (
        <TabsContent key={v.value} value={v.value} className="rounded-lg border p-4">
          {v.label} table goes here.
        </TabsContent>
      ))}
    </Tabs>
  )
}
