import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

/** Hide the built-in corner button and render your own close control with DialogClose + render. */
export function CustomCloseDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>Share</DialogTrigger>
      <DialogContent showCloseButton={false}>
        <DialogHeader>
          <DialogTitle>Share link</DialogTitle>
          <DialogDescription>Anyone with the link can view this document.</DialogDescription>
        </DialogHeader>
        <code className="rounded-md bg-muted px-2 py-1 text-xs">https://example.com/doc/42</code>
        <DialogClose render={<Button variant="secondary" className="justify-self-end" />}>Done</DialogClose>
      </DialogContent>
    </Dialog>
  )
}
