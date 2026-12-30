import { cn } from "@/lib/utils"
import { helper } from "@/lib/markdown-helper"

export function Markdown({ children }: { children: React.ReactNode }) {
  return <div className={cn(helper())}>{children}</div>
}
