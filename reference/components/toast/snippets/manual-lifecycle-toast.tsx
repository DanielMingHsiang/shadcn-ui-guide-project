"use client"

import { Button } from "@/components/ui/button"
import { toast } from "@/components/ui/toast"

/**
 * Manual lifecycle without toast.promise: one toast that goes loading → success / error,
 * plus an "undo" toast that closes itself. Requires <Toaster /> mounted once in the app root.
 *
 * - `timeout: 0` keeps the loading toast open until we update it.
 * - toast.update(id, …) changes it in place (same element, no stacking).
 * - Re-adding with the same `id` also updates in place and restarts the auto-dismiss timer.
 */
async function saveDraft(fail: boolean) {
  await new Promise((r) => setTimeout(r, 1200))
  if (fail) throw new Error("Network unreachable")
}

export default function ManualLifecycleToast() {
  async function run(fail: boolean) {
    const id = toast.add({ type: "loading", title: "Saving draft…", timeout: 0 })
    try {
      await saveDraft(fail)
      toast.update(id, { type: "success", title: "Draft saved", timeout: 4000 })
    } catch (error) {
      toast.update(id, {
        type: "error",
        title: "Could not save draft",
        description: error instanceof Error ? error.message : String(error),
        priority: "high", // announced urgently; use for errors only
        timeout: 8000,
      })
    }
  }

  function archive() {
    const id = toast.add({
      title: "Conversation archived",
      actionProps: {
        children: "Undo",
        onClick() {
          // restore here, then dismiss
          toast.close(id)
        },
      },
    })
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => run(false)}>
        Save (succeeds)
      </Button>
      <Button variant="outline" onClick={() => run(true)}>
        Save (fails)
      </Button>
      <Button variant="outline" onClick={archive}>
        Archive with undo
      </Button>
    </div>
  )
}
