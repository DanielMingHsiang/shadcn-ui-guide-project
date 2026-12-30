"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function ItemTabs({ official, showcase, guide }: { official: React.ReactNode; showcase: React.ReactNode | null; guide: React.ReactNode | null }) {
  return (
    <Tabs defaultValue="official">
      <TabsList>
        <TabsTrigger value="official">Official</TabsTrigger>
        {showcase && <TabsTrigger value="showcase">Showcase</TabsTrigger>}
        {guide && <TabsTrigger value="guide">Guide patterns (non-official)</TabsTrigger>}
      </TabsList>
      <TabsContent value="official" keepMounted>{official}</TabsContent>
      {showcase && <TabsContent value="showcase" keepMounted>{showcase}</TabsContent>}
      {guide && <TabsContent value="guide" keepMounted>{guide}</TabsContent>}
    </Tabs>
  )
}
