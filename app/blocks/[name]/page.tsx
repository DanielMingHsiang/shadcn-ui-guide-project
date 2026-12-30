import { DemoPreview } from "@/app/_site/demo-preview"
import { SourceView } from "@/app/_site/source-view"
import { manifest, routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().blocks.map((name) => ({ name }))
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  const b = manifest().blocks.find((x) => x.name === name)!
  const page = `registry/blocks/${name}/page.tsx`
  return (
    <main className="p-6">
      <h1 className="mb-4 text-2xl font-semibold">Block: {name}</h1>
      {b.files.includes(page) && <DemoPreview path={page} />}
      {b.files.filter((f) => /\.tsx$/.test(f)).map((f) => <SourceView key={f} path={f} />)}
    </main>
  )
}
