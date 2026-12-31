import { notFound } from "next/navigation"
import { DemoPreview } from "./demo-preview"
import { demoEntries } from "./demo-list"
import { MissingDemo } from "./missing-demo"
import { SourceView } from "./source-view"
import { ItemTabs } from "./item-tabs"
import { exists, item as getItem, read, itemDir, snippets } from "./data"
import { Markdown } from "./markdown"

export async function ItemPage({ name, kind }: { name: string; kind: "component" | "ai-element" }) {
  const it = getItem(name, kind)
  if (!it) notFound()
  const sections = demoEntries(it.demos)
  const guidePath = `${itemDir(it)}/AI-GUIDE.md`
  const official = (
    <div className="flex flex-col gap-8">
      {sections.map((d) =>
        d.kind === "missing" ? (
          <section key={d.key}>
            <h3 className="mb-2 text-sm font-medium">{d.section || "Demo"}</h3>
            <MissingDemo name={d.name} />
          </section>
        ) : (
          <section key={d.key}>
            <h3 className="mb-2 text-sm font-medium">{d.section || "Demo"}{d.referenced ? "" : " (unreferenced)"}</h3>
            <DemoPreview path={d.path} />
            <SourceView path={d.path} />
          </section>
        )
      )}
    </div>
  )
  const showcase = it.showcase ? (
    <div>
      <DemoPreview path={it.showcase} />
      <SourceView path={it.showcase} />
    </div>
  ) : null
  const snips = snippets(it)
  const guide = exists(guidePath) ? (
    <div className="flex flex-col gap-8">
      <Markdown source={read(guidePath)} />
      {snips.map((s) => (
        <section key={s}>
          <DemoPreview path={s} />
          <SourceView path={s} />
        </section>
      ))}
    </div>
  ) : null
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">{it.title}</h1>
      <p className="mb-6 text-muted-foreground">{it.description}</p>
      {it.adapted && <p className="mb-4 text-xs text-muted-foreground">Some upstream previews use the base-rhea style; rendered here with base-nova.</p>}
      <ItemTabs official={official} showcase={showcase} guide={guide} />
    </main>
  )
}
