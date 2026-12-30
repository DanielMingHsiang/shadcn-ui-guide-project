"use client"

import * as React from "react"

import { cn } from "@/lib/utils"
import { Card, CardContent } from "@/components/ui/card"
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
  type CarouselApi,
} from "@/components/ui/carousel"

/**
 * Dot pagination via the Embla API from setApi: scrollSnapList() for the count,
 * selectedScrollSnap() + the "select" event for the active dot, scrollTo(i) on click.
 * Unsubscribe in the effect cleanup (the official carousel-api demo does not).
 */
export default function CarouselDots() {
  const [api, setApi] = React.useState<CarouselApi>()
  const [selected, setSelected] = React.useState(0)
  const [snaps, setSnaps] = React.useState<number[]>([])

  React.useEffect(() => {
    if (!api) return
    const sync = () => {
      setSnaps(api.scrollSnapList())
      setSelected(api.selectedScrollSnap())
    }
    sync()
    api.on("select", sync)
    api.on("reInit", sync)
    return () => {
      api.off("select", sync)
      api.off("reInit", sync)
    }
  }, [api])

  return (
    // px-12 leaves room for the arrow buttons, which sit at -left-12 / -right-12.
    <div className="w-full max-w-md px-12">
      <Carousel setApi={setApi} opts={{ align: "start", loop: true }} aria-label="Featured items">
        <CarouselContent>
          {Array.from({ length: 6 }, (_, i) => (
            <CarouselItem key={i} className="basis-1/2" aria-label={`${i + 1} of 6`}>
              <Card>
                <CardContent className="flex aspect-square items-center justify-center">
                  <span className="text-3xl font-semibold">{i + 1}</span>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious />
        <CarouselNext />
      </Carousel>
      <div className="mt-4 flex justify-center gap-2">
        {snaps.map((_, i) => (
          <button
            key={i}
            type="button"
            aria-label={`Go to slide group ${i + 1}`}
            aria-current={i === selected ? "true" : undefined}
            onClick={() => api?.scrollTo(i)}
            className={cn(
              "size-2 rounded-full bg-muted-foreground/30 transition-colors",
              i === selected && "bg-primary"
            )}
          />
        ))}
      </div>
    </div>
  )
}
