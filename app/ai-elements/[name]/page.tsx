import { ItemPage } from "@/app/_site/item-page"
import { routes } from "@/app/_site/data"

export function generateStaticParams() {
  return routes().aiElements.map((name) => ({ name }))
}

export default async function Page({ params }: { params: Promise<{ name: string }> }) {
  const { name } = await params
  return <ItemPage name={name} kind="ai-element" />
}
