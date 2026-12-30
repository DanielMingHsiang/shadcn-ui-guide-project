export function renderTokensMd(globalsCss: string, uiSources: Record<string, string>): string {
  const block = (sel: string) => {
    const m = globalsCss.match(new RegExp(`${sel.replace(".", "\\.")}\\s*\\{([\\s\\S]*?)\\}`))
    const vars: Record<string, string> = {}
    for (const v of m?.[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g) ?? []) vars[v[1]] = v[2].trim()
    return vars
  }
  const light = block(":root")
  const dark = block(".dark")
  const out = [
    "# Theme tokens (generated)",
    "",
    "> From `app/globals.css`. Usage notes: [tokens.guide.md](tokens.guide.md).",
    "",
    "| Variable | Light | Dark | Used by (components/ui) |",
    "|---|---|---|---|",
  ]
  for (const name of Object.keys(light)) {
    const token = name.slice(2)
    const users = Object.entries(uiSources)
      .filter(([, src]) => new RegExp(`(?:bg|text|border|ring|fill|stroke|outline|from|to|via|shadow)-${token}(?![\\w-])`).test(src))
      .map(([f]) => f.replace(/^components\/ui\//, "").replace(/\.tsx$/, ""))
      .sort()
    out.push(`| \`${name}\` | \`${light[name]}\` | ${dark[name] ? `\`${dark[name]}\`` : ""} | ${users.join(", ")} |`)
  }
  return out.join("\n")
}

export function renderVersionsMd(versions: Record<string, string>): string {
  const out = ["# Verified versions (generated)", "", "The reference was verified with these exact versions. The target project's own package.json wins; if a copied item needs a newer version, state it and ask before upgrading.", "", "| Package | Version |", "|---|---|"]
  for (const [k, v] of Object.entries(versions).sort()) out.push(`| ${k} | ${v} |`)
  return out.join("\n")
}
