"use client"

import * as React from "react"

import { Button } from "@/components/ui/button"
import {
  Drawer,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
} from "@/components/ui/drawer"

// Numbers 0–1 = fraction of viewport height, numbers > 1 = px, strings accept "px" / "rem". Vertical drawers only.
const SNAP_POINTS = [0.4, 1] as const
type SnapPoint = number | string | null

/**
 * Controlled open + controlled snap point.
 * - snapPoint / onSnapPointChange replace Vaul's activeSnapPoint / setActiveSnapPoint.
 * - reset the snap point when the drawer closes so it reopens at the peek height.
 * - `data-expanded` is set on the popup at the full snap point: style descendants with
 *   group-data-expanded/drawer-popup:… (the popup carries group/drawer-popup).
 */
export default function ControlledSnapDrawer() {
  const [open, setOpen] = React.useState(false)
  const [snapPoint, setSnapPoint] = React.useState<SnapPoint>(SNAP_POINTS[0])

  return (
    <Drawer
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) setSnapPoint(SNAP_POINTS[0])
      }}
      snapPoints={[...SNAP_POINTS]}
      snapPoint={snapPoint}
      onSnapPointChange={setSnapPoint}
      showSwipeHandle
    >
      <DrawerTrigger render={<Button variant="outline" />}>Track order</DrawerTrigger>
      <DrawerContent>
        <DrawerHeader>
          <DrawerTitle>Order on the way</DrawerTitle>
          <DrawerDescription>Drag up for the full timeline.</DrawerDescription>
        </DrawerHeader>
        <div className="flex-1 overflow-y-auto p-4">
          <ol className="flex flex-col gap-3 text-sm">
            {["Order placed", "Packed", "Shipped", "Out for delivery", "Delivered"].map((step, i) => (
              <li key={step} className="flex items-center gap-2">
                <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs">{i + 1}</span>
                {step}
              </li>
            ))}
          </ol>
          <p className="mt-4 hidden text-sm text-muted-foreground group-data-expanded/drawer-popup:block">
            Courier notes and proof of delivery appear here when expanded.
          </p>
        </div>
        <DrawerFooter>
          <Button variant="secondary" onClick={() => setSnapPoint(snapPoint === 1 ? SNAP_POINTS[0] : 1)}>
            {snapPoint === 1 ? "Collapse" : "Expand"}
          </Button>
          <DrawerClose render={<Button variant="outline" />}>Close</DrawerClose>
        </DrawerFooter>
      </DrawerContent>
    </Drawer>
  )
}
