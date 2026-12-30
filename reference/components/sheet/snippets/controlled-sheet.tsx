"use client"

import * as React from "react"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet"

type Order = { id: string; customer: string; total: string; status: "paid" | "pending" }

const ORDERS: Order[] = [
  { id: "ORD-1001", customer: "Ada Lovelace", total: "$120.00", status: "paid" },
  { id: "ORD-1002", customer: "Alan Turing", total: "$48.50", status: "pending" },
  { id: "ORD-1003", customer: "Grace Hopper", total: "$310.00", status: "paid" },
]

/**
 * Controlled sheet driven by a selection: one Sheet for the whole list, no SheetTrigger.
 * Keep the last selected item while closing so the exit animation still has content.
 */
export default function ControlledSheet() {
  const [open, setOpen] = React.useState(false)
  const [selected, setSelected] = React.useState<Order | null>(null)

  return (
    <>
      <ul className="flex w-full max-w-sm flex-col divide-y rounded-lg border text-sm">
        {ORDERS.map((order) => (
          <li key={order.id}>
            <button
              type="button"
              className="flex w-full items-center justify-between p-3 text-left hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
              onClick={() => {
                setSelected(order)
                setOpen(true)
              }}
            >
              <span>{order.customer}</span>
              <span className="text-muted-foreground">{order.total}</span>
            </button>
          </li>
        ))}
      </ul>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent side="right">
          <SheetHeader>
            <SheetTitle>{selected?.id ?? "Order"}</SheetTitle>
            <SheetDescription>Order placed by {selected?.customer}.</SheetDescription>
          </SheetHeader>
          <dl className="grid grid-cols-2 gap-2 px-4 text-sm">
            <dt className="text-muted-foreground">Total</dt>
            <dd>{selected?.total}</dd>
            <dt className="text-muted-foreground">Status</dt>
            <dd>
              <Badge variant={selected?.status === "paid" ? "secondary" : "outline"}>{selected?.status}</Badge>
            </dd>
          </dl>
          <SheetFooter>
            <Button onClick={() => setOpen(false)}>Done</Button>
          </SheetFooter>
        </SheetContent>
      </Sheet>
    </>
  )
}
