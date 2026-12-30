"use client"

import { Button } from "@/components/ui/button"
import {
  Toast,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  createToastManager,
  useToastManager,
} from "@/components/ui/toast"

/**
 * Extending: a custom toaster built from the exported parts, with typed per-toast `data`.
 * Use this INSTEAD of the default <Toaster /> when every toast needs custom markup
 * (avatar, link, progress…). Rendering both is possible, but they share the same screen corner.
 *
 * The manager is created once at module level, so it can be called from anywhere (event handlers,
 * stores, fetch wrappers) — not only from components under the provider.
 */
type MessageToastData = { sender: string; avatar: string; href: string }

export const messageToast = createToastManager<MessageToastData>()

function MessageToastList() {
  const { toasts } = useToastManager<MessageToastData>()
  return toasts.map((t) => (
    // swipeDirection: allow dismissing by swiping right only
    <Toast key={t.id} toast={t} swipeDirection="right">
      <ToastContent className="items-start">
        {t.data && (
          <img src={t.data.avatar} alt="" className="size-8 shrink-0 rounded-full bg-muted" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ToastTitle />
          <ToastDescription className="line-clamp-2" />
          {t.data && (
            <a href={t.data.href} className="text-xs font-medium underline underline-offset-3">
              Open conversation
            </a>
          )}
        </div>
        <ToastClose />
      </ToastContent>
    </Toast>
  ))
}

export function MessageToaster({ children }: { children?: React.ReactNode }) {
  return (
    <ToastProvider toastManager={messageToast} limit={2} timeout={6000}>
      {children}
      <ToastPortal>
        <ToastViewport>
          <MessageToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  )
}

export default function CustomToastListDemo() {
  return (
    <MessageToaster>
      <Button
        variant="outline"
        onClick={() =>
          messageToast.add({
            title: "New message from Mia",
            description: "Can you review the onboarding copy before Friday?",
            data: { sender: "Mia", avatar: "/placeholders/avatar.svg", href: "#" },
          })
        }
      >
        Simulate incoming message
      </Button>
    </MessageToaster>
  )
}
