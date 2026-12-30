"use client"

import * as React from "react"
import dynamic from "next/dynamic"
import { demos } from "@/app/_generated/demos"
import { DemoBoundary } from "./demo-boundary"
import { DirectionProvider } from "@/components/ui/direction"

type AnyComponent = React.ComponentType<Record<string, never>>

function pick(mod: Record<string, unknown>): AnyComponent {
  if (typeof mod.default === "function") return mod.default as AnyComponent
  const fn = Object.entries(mod).find(([k, v]) => typeof v === "function" && /^[A-Z]/.test(k))
  if (!fn) throw new Error("no component export")
  return fn[1] as AnyComponent
}

const cache = new Map<string, React.ComponentType>()
function loaderFor(path: string): React.ComponentType {
  let C = cache.get(path)
  if (!C) {
    C = dynamic(() => demos[path]().then(pick), {
      ssr: false,
      loading: () => <div data-demo-loading={path} className="text-xs text-muted-foreground">Loading…</div>,
    })
    cache.set(path, C)
  }
  return C
}

export function DemoClient({ path }: { path: string }) {
  if (!demos[path]) return <div data-demo-error={path}>Not imported: {path}</div>
  const Demo = loaderFor(path)
  const rtl = /-rtl\.tsx$/.test(path)
  const inner = (
    <DemoBoundary path={path}>
      {/* Demo comes from a module-level cache (one dynamic() per path), so it is stable across renders. */}
      {/* eslint-disable-next-line react-hooks/static-components */}
      <Demo />
    </DemoBoundary>
  )
  return (
    <div data-demo={path} className="flex min-h-32 items-center justify-center rounded-lg border p-6" dir={rtl ? "rtl" : undefined}>
      {rtl ? <DirectionProvider direction="rtl">{inner}</DirectionProvider> : inner}
    </div>
  )
}
