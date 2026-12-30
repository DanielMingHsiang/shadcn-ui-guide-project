import { DemoClient } from "./demo-client"

export function DemoPreview({ path }: { path: string }) {
  return <DemoClient path={path} />
}
