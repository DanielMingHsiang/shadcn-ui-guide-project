const ASSET = /["'`]\/([\w./-]+\.(?:png|jpe?g|svg|webp|gif|ico|mp4|webm))["'`]/g

/** Root-relative static assets a demo references (served from upstream apps/v4/public). */
export function referencedPublicAssets(code: string): string[] {
  const out = new Set<string>()
  for (const m of code.matchAll(ASSET)) if (!m[1].startsWith("placeholders/")) out.add(m[1])
  return [...out].sort()
}
