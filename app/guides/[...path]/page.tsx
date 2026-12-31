import { Markdown } from "@/app/_site/markdown"
import { DemoPreview } from "@/app/_site/demo-preview"
import { SourceView } from "@/app/_site/source-view"
import { demoEntries } from "@/app/_site/demo-list"
import { MissingDemo } from "@/app/_site/missing-demo"
import { exists, manifest, read, routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().guides.map((g) => ({ path: g.split("/") }))
}

export default async function Page({ params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const base = `reference/guides/${path.join("/")}`
  const guide = `${base}.guide.md`
  return (
    <main className="mx-auto max-w-4xl p-6">
      <Markdown source={read(`${base}.official.md`)} />
      {demoEntries(manifest().guides.find((g) => g.path === `${base}.official.md`)?.demos ?? []).map((d) => (
        <section key={d.key} className="mt-6">
          <h3 className="mb-2 text-sm font-medium">{d.section || "Demo"}</h3>
          {d.kind === "missing" ? (
            <MissingDemo name={d.name} />
          ) : (
            <>
              <DemoPreview path={d.path} />
              <SourceView path={d.path} />
            </>
          )}
        </section>
      ))}
      {exists(guide) && (
        <>
          <hr className="my-8" />
          <p className="text-xs text-muted-foreground">Non-official guide</p>
          <Markdown source={read(guide)} />
        </>
      )}
    </main>
  )
}
