import { Markdown } from "@/components/markdown"
import { Missing } from "@/components/does-not-exist"

export function ChatMini() {
  return <Markdown>{Missing ? "a" : "b"}</Markdown>
}
