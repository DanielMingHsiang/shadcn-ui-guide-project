"use client"

import * as React from "react"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

const TAB_VALUES = ["overview", "activity", "settings"] as const
type TabValue = (typeof TAB_VALUES)[number]

function isTabValue(value: unknown): value is TabValue {
  return TAB_VALUES.includes(value as TabValue)
}

/**
 * Controlled tabs synced to the URL hash (#activity), so the active tab survives reloads
 * and can be linked. Next.js alternative: useSearchParams() + router.replace("?tab=…");
 * React Router: useSearchParams(). Base UI's onValueChange value is typed `any`: narrow it.
 */
export default function ControlledTabs() {
  const [tab, setTab] = React.useState<TabValue>("overview")

  // Read the hash after mount (not during render) to avoid a hydration mismatch.
  React.useEffect(() => {
    const fromHash = window.location.hash.slice(1)
    if (isTabValue(fromHash)) setTab(fromHash)
  }, [])

  return (
    <Tabs
      value={tab}
      onValueChange={(value) => {
        if (!isTabValue(value)) return
        setTab(value)
        window.history.replaceState(null, "", `#${value}`)
      }}
      className="w-full max-w-md"
    >
      <TabsList>
        <TabsTrigger value="overview">Overview</TabsTrigger>
        <TabsTrigger value="activity">Activity</TabsTrigger>
        <TabsTrigger value="settings">Settings</TabsTrigger>
      </TabsList>
      <TabsContent value="overview">Overview content.</TabsContent>
      <TabsContent value="activity">Activity content.</TabsContent>
      <TabsContent value="settings">Settings content.</TabsContent>
    </Tabs>
  )
}
