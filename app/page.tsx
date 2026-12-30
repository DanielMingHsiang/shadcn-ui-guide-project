import Link from "next/link"
import { categories, manifest, routes } from "@/app/_site/data"
import { itemKey, type Item } from "@/scripts/sync/types"

export default function Home() {
  const m = manifest()
  const cats = categories()
  const r = routes()
  const groups = new Map<string, Item[]>()
  for (const it of m.items) {
    const c = cats[itemKey(it)]?.category ?? (it.kind === "ai-element" ? "AI Elements" : "Components")
    groups.set(c, [...(groups.get(c) ?? []), it])
  }
  const href = (i: Item) => (i.kind === "ai-element" ? `/ai-elements/${i.name}` : `/components/${i.name}`)
  return (
    <main className="mx-auto max-w-5xl p-6">
      <h1 className="text-2xl font-semibold">shadcn/ui Base UI reference</h1>
      <p className="mb-8 text-sm text-muted-foreground">Release {m.release} · upstream {m.upstream.commit.slice(0, 7)} · CLI {m.cli}</p>
      {[...groups.entries()].sort().map(([c, names]) => (
        <section key={c} className="mb-6">
          <h2 className="mb-2 font-medium">{c}</h2>
          <ul className="flex flex-wrap gap-2 text-sm">
            {names.map((i) => <li key={itemKey(i)}><Link className="underline" href={href(i)}>{i.name}</Link></li>)}
          </ul>
        </section>
      ))}
      <section className="mb-6"><h2 className="mb-2 font-medium">Blocks</h2><ul className="flex flex-wrap gap-2 text-sm">{r.blocks.map((b) => <li key={b}><Link className="underline" href={`/blocks/${b}`}>{b}</Link></li>)}</ul></section>
      <section className="mb-6"><h2 className="mb-2 font-medium">Charts (adapted)</h2><ul className="flex flex-wrap gap-2 text-sm">{r.charts.map((c) => <li key={c}><Link className="underline" href={`/charts/${c}`}>{c}</Link></li>)}</ul></section>
      <section><h2 className="mb-2 font-medium">Guides</h2><ul className="flex flex-col gap-1 text-sm">{r.guides.map((g) => <li key={g}><Link className="underline" href={`/guides/${g}`}>{g}</Link></li>)}</ul></section>
    </main>
  )
}
