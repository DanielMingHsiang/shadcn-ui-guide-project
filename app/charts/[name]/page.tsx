import { DemoPreview } from "@/app/_site/demo-preview"
import { SourceView } from "@/app/_site/source-view"
import { routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().charts.map((name) => ({ name }))
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const p = `registry/charts/${name}.tsx`
  return (
    <main className="mx-auto max-w-4xl p-6">
      <h1 className="text-2xl font-semibold">Chart: {name}</h1>
      <p className="mb-4 text-xs text-muted-foreground">Adapted from new-york-v4 (Radix) chart; not an upstream Base UI file.</p>
      <DemoPreview path={p} />
      <SourceView path={p} />
    </main>
  )
}
