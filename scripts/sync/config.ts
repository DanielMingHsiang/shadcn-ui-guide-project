export const UPSTREAM_REPO = "https://github.com/shadcn-ui/ui.git"
export const V4 = "apps/v4"

export interface DocSection {
  upstream: string            // dir under apps/v4/content/docs
  dest: string                // dir under reference/
  kind: "item" | "guide" | "changelog"
  itemKind?: "component" | "ai-element"
  demos: boolean
}

export const DOC_SECTIONS: DocSection[] = [
  { upstream: "components/base", dest: "components", kind: "item", itemKind: "component", demos: true },
  { upstream: "ai-elements/base", dest: "ai-elements", kind: "item", itemKind: "ai-element", demos: true },
  { upstream: "react", dest: "guides/react", kind: "guide", demos: true },
  { upstream: "utils", dest: "guides/utils", kind: "guide", demos: true },
  { upstream: "helpers", dest: "guides/helpers", kind: "guide", demos: true },
  { upstream: "forms", dest: "guides/forms", kind: "guide", demos: true },
  { upstream: "dark-mode", dest: "guides/dark-mode", kind: "guide", demos: false },
  { upstream: "rtl", dest: "guides/rtl", kind: "guide", demos: false },
  { upstream: "installation", dest: "guides/installation", kind: "guide", demos: false },
  { upstream: "(root)", dest: "guides/core", kind: "guide", demos: false },
  { upstream: "registry", dest: "guides/registry", kind: "guide", demos: false },
  { upstream: "changelog", dest: "changelog", kind: "changelog", demos: false },
]

export const EXCLUDED_DOCS = [
  "(root)/figma.mdx",
  "(root)/_v0.mdx",
  "(root)/legacy.mdx",
  "(root)/javascript.mdx",
  "registry/open-in-v0.mdx",
]

export const CODE = {
  docs: `${V4}/content/docs`,
  examples: `${V4}/examples/base`,
  showcase: `${V4}/registry/bases/base/examples`,
  blocks: `${V4}/registry/bases/base/blocks`,
  baseUi: `${V4}/registry/bases/base/ui`,
  baseComponents: `${V4}/registry/bases/base/components`,
  charts: `${V4}/registry/new-york-v4/charts`,
  formExamples: `${V4}/registry/new-york-v4/examples`,
  siteComponents: `${V4}/components`,
  siteLib: `${V4}/lib`,
  siteHooks: `${V4}/hooks`,
  packageJson: `${V4}/package.json`,
  publicDir: `${V4}/public`,
  skillShadcn: "skills/shadcn",
  skillMigrate: "skills/migrate-radix-to-base",
} as const

export const SPARSE_PATHS = [
  `${V4}/content/docs`,
  `${V4}/examples/base`,
  `${V4}/registry/bases/base`,
  `${V4}/registry/new-york-v4/charts`,
  `${V4}/registry/new-york-v4/examples`,
  `${V4}/components`,
  `${V4}/lib`,
  `${V4}/hooks`,
  "skills",
]

/** Output roots (posix, relative to repo root). */
export const OUT = {
  examples: "registry/examples",
  showcase: "registry/showcase",
  blocks: "registry/blocks",
  charts: "registry/charts",
  support: "registry/_support",
  reference: "reference",
  skillShadcn: ".claude/skills/shadcn",
  skillMigrate: "reference/official-skills/migrate-radix-to-base",
} as const

/**
 * Known, expected sync report entries (explained here so the report has no unexplained items):
 * - Quarantined blocks `preview` and `preview-02`: upstream's design-system preview pages for
 *   ui.shadcn.com/create; they import site-only modules (@/app/(create)/lib/*, @/registry/styles,
 *   IconPlaceholder without lucide names). Not useful outside the site.
 * - Upstream ui entry `form` declares no files in registry/bases/base/ui/_registry.ts; never installed
 *   (form guidance lives in the field component and reference/guides/forms/).
 */
