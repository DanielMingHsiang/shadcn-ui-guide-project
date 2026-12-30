import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

/** Long content: cap the popup height and scroll only the body so header and footer stay visible. */
export function ScrollableDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Terms of service</DialogTrigger>
      <DialogContent className="flex max-h-[min(600px,80vh)] flex-col">
        <DialogHeader>
          <DialogTitle>Terms of service</DialogTitle>
          <DialogDescription>Scroll to read everything.</DialogDescription>
        </DialogHeader>
        <div className="-mx-4 min-h-0 flex-1 overflow-y-auto px-4">
          {Array.from({ length: 12 }).map((_, i) => (
            <p key={i} className="mb-3 text-sm leading-relaxed">
              Section {i + 1}. Lorem ipsum dolor sit amet, consectetur adipiscing elit. Integer posuere erat a ante.
            </p>
          ))}
        </div>
        <DialogFooter>
          <DialogClose render={<Button />}>I agree</DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
