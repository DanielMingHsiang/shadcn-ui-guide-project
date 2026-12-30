"use client"

import { Progress, ProgressLabel, ProgressValue } from "@/components/ui/progress"

/**
 * What the official demos do not show:
 * 1. Indeterminate state: value={null}. Base UI then gives the indicator no width, so the
 *    installed component shows an empty track unless you style data-indeterminate yourself.
 * 2. Thicker track / custom indicator color without editing components/ui/progress.tsx
 *    (Progress always renders its own ProgressTrack + ProgressIndicator, so target them by data-slot).
 * 3. Custom value text: ProgressValue children is a function (formattedValue, value) => node;
 *    `format` takes Intl.NumberFormat options; `max` changes the scale.
 */
export default function ProgressStates() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-6">
      <Progress
        value={null}
        className="data-indeterminate:**:data-[slot=progress-indicator]:w-1/3 data-indeterminate:**:data-[slot=progress-indicator]:animate-pulse"
      >
        <ProgressLabel>Preparing export…</ProgressLabel>
      </Progress>

      <Progress
        value={72}
        className="*:data-[slot=progress-track]:h-2 **:data-[slot=progress-indicator]:bg-emerald-600"
      >
        <ProgressLabel>Storage used</ProgressLabel>
        <ProgressValue />
      </Progress>

      <Progress value={3} max={8} getAriaValueText={(_, value) => `${value ?? 0} of 8 steps`}>
        <ProgressLabel>Onboarding</ProgressLabel>
        <ProgressValue>{(_, value) => `${value ?? 0} / 8`}</ProgressValue>
      </Progress>
    </div>
  )
}
