"use client"

import * as React from "react"

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion"
import { Button } from "@/components/ui/button"

const faqs = [
  { id: "shipping", q: "How long does shipping take?", a: "3–5 business days within the EU." },
  { id: "returns", q: "Can I return an item?", a: "Yes, within 30 days in original packaging." },
  { id: "warranty", q: "Is there a warranty?", a: "Two years on all hardware products." },
]

/**
 * Controlled + multiple: "Expand all / Collapse all" buttons drive the value array.
 * hiddenUntilFound lets the browser's find-in-page (Ctrl+F) search closed answers and open them.
 */
export default function ControlledFaq() {
  const [open, setOpen] = React.useState<string[]>(["shipping"])

  return (
    <div className="flex w-full max-w-lg flex-col gap-3">
      <div className="flex gap-2">
        <Button variant="outline" size="sm" onClick={() => setOpen(faqs.map((f) => f.id))}>
          Expand all
        </Button>
        <Button variant="outline" size="sm" onClick={() => setOpen([])}>
          Collapse all
        </Button>
      </div>
      <Accordion
        multiple
        hiddenUntilFound
        value={open}
        onValueChange={(value) => setOpen(value as string[])}
      >
        {faqs.map((f) => (
          <AccordionItem key={f.id} value={f.id}>
            <AccordionTrigger>{f.q}</AccordionTrigger>
            <AccordionContent>{f.a}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  )
}
