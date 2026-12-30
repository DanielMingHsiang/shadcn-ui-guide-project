import { Example } from "@/registry/bases/base/components/example"
import { Button } from "@/registry/bases/base/ui/button"
import { IconPlaceholder } from "@/app/(create)/components/icon-placeholder"

export default function ButtonExample() {
  return (
    <Example title="x">
      <Button><IconPlaceholder lucide="PlusIcon" tabler="IconPlus" /></Button>
    </Example>
  )
}
