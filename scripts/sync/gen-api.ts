import ts from "typescript"
import path from "node:path"
import { fromRoot, rel, toPosix } from "../lib/paths"
import { cmp } from "../lib/sort"

export interface UiApi {
  file: string
  exports: string[]
  variants: Record<string, Record<string, string[]>>
  defaultVariants: Record<string, Record<string, string>>
  primitives: { module: string; docsUrl: string }[]
  props: Record<string, { own: string[]; baseUi: string[]; dom: string[] }>
}

let program: ts.Program | null = null
let programFiles: string[] = []

function getProgram(files: string[]): ts.Program {
  const key = files.slice().sort()
  if (program && key.every((f) => programFiles.includes(f))) return program
  const cfgPath = fromRoot("tsconfig.json")
  const cfg = ts.readConfigFile(cfgPath, ts.sys.readFile)
  const parsed = ts.parseJsonConfigFileContent(cfg.config, ts.sys, path.dirname(cfgPath))
  program = ts.createProgram({ rootNames: key, options: { ...parsed.options, noEmit: true } })
  programFiles = key
  return program
}

export function extractApi(uiFileAbs: string, allFiles: string[] = [uiFileAbs]): UiApi {
  const prog = getProgram(allFiles)
  const checker = prog.getTypeChecker()
  const sf = prog.getSourceFile(uiFileAbs)!
  const api: UiApi = { file: rel(uiFileAbs), exports: [], variants: {}, defaultVariants: {}, primitives: [], props: {} }

  const literalKeys = (o: ts.ObjectLiteralExpression) =>
    o.properties.filter(ts.isPropertyAssignment).map((p) => (p.name as ts.Identifier | ts.StringLiteral).text)

  sf.forEachChild((node) => {
    if (ts.isImportDeclaration(node)) {
      const mod = (node.moduleSpecifier as ts.StringLiteral).text
      const m = mod.match(/^@base-ui\/react\/(.+)$/)
      if (m) api.primitives.push({ module: mod, docsUrl: `https://base-ui.com/react/components/${m[1]}` })
    }
    if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
      for (const e of node.exportClause.elements) api.exports.push(e.name.text)
    }
    if (ts.isVariableStatement(node)) {
      for (const d of node.declarationList.declarations) {
        const init = d.initializer
        if (!init || !ts.isCallExpression(init) || init.expression.getText(sf) !== "cva") continue
        const name = (d.name as ts.Identifier).text
        const opts = init.arguments[1]
        if (!opts || !ts.isObjectLiteralExpression(opts)) continue
        for (const p of opts.properties.filter(ts.isPropertyAssignment)) {
          const key = (p.name as ts.Identifier).text
          if (key === "variants" && ts.isObjectLiteralExpression(p.initializer)) {
            api.variants[name] = {}
            for (const v of p.initializer.properties.filter(ts.isPropertyAssignment)) {
              if (ts.isObjectLiteralExpression(v.initializer)) api.variants[name][(v.name as ts.Identifier).text] = literalKeys(v.initializer)
            }
          }
          if (key === "defaultVariants" && ts.isObjectLiteralExpression(p.initializer)) {
            api.defaultVariants[name] = {}
            for (const v of p.initializer.properties.filter(ts.isPropertyAssignment)) {
              api.defaultVariants[name][(v.name as ts.Identifier).text] = (v.initializer as ts.StringLiteral).text
            }
          }
        }
      }
    }
  })

  const moduleSym = checker.getSymbolAtLocation(sf)
  for (const exp of moduleSym ? checker.getExportsOfModule(moduleSym) : []) {
    if (!/^[A-Z]/.test(exp.name)) continue
    const target = exp.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(exp) : exp
    const decl = target.valueDeclaration ?? target.declarations?.[0]
    if (!decl) continue
    const sigs = checker.getTypeOfSymbolAtLocation(target, decl).getCallSignatures()
    const param = sigs[0]?.getParameters()[0]
    if (!param) continue
    const propsType = checker.getTypeOfSymbolAtLocation(param, decl)
    const entry = { own: [] as string[], baseUi: [] as string[], dom: [] as string[] }
    for (const prop of propsType.getProperties()) {
      const file = toPosix(prop.declarations?.[0]?.getSourceFile().fileName ?? "")
      if (file === toPosix(uiFileAbs)) entry.own.push(prop.name)
      else if (file.includes("/node_modules/@base-ui/")) entry.baseUi.push(prop.name)
      else entry.dom.push(prop.name)
    }
    entry.own.sort(cmp)
    entry.baseUi.sort(cmp)
    entry.dom.sort(cmp)
    api.props[exp.name] = entry
  }
  api.exports.sort()
  return api
}

const titleCase = (s: string) => s.split("-").map((w) => w[0].toUpperCase() + w.slice(1)).join(" ")

export function renderApiMd(item: string, apis: UiApi[]): string {
  const out: string[] = [`# ${titleCase(item)} — API (generated)`, "", "> Generated from installed source and type definitions. Do not edit.", ""]
  for (const a of apis) {
    out.push(`## \`${a.file}\``, "", `Exports: ${a.exports.map((e) => `\`${e}\``).join(", ")}`, "")
    for (const p of a.primitives) out.push(`Base UI primitive: \`${p.module}\` — ${p.docsUrl} (online)`)
    if (a.primitives.length) out.push("")
    for (const [cva, keys] of Object.entries(a.variants)) {
      out.push(`### Variants: \`${cva}\``, "", "| key | options | default |", "|---|---|---|")
      for (const [k, opts] of Object.entries(keys)) out.push(`| ${k} | ${opts.join(", ")} | ${a.defaultVariants[cva]?.[k] ?? ""} |`)
      out.push("")
    }
    for (const [comp, p] of Object.entries(a.props)) {
      out.push(`### \`${comp}\` props`, "")
      out.push(`- shadcn-level: ${p.own.length ? p.own.map((x) => `\`${x}\``).join(", ") : "none"}`)
      out.push(`- Base UI: ${p.baseUi.length ? p.baseUi.map((x) => `\`${x}\``).join(", ") : "none"}`)
      out.push(`- plus ${p.dom.length} standard DOM/React props (listed once at the end of this section)`, "")
    }
    const dom = [...new Set(Object.values(a.props).flatMap((p) => p.dom))].sort(cmp)
    if (dom.length) out.push("<details><summary>Standard DOM/React props accepted</summary>", "", dom.map((x) => `\`${x}\``).join(", "), "", "</details>", "")
  }
  return out.join("\n")
}
