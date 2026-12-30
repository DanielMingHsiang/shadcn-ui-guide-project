/**
 * Offline safety: upstream demos load avatars/photos from the internet. Generated code points them at
 * local placeholders in public/placeholders/ so every demo renders on an air-gapped machine.
 */
const RULES: [RegExp, string][] = [
  [/(["'`])https:\/\/github\.com\/[\w.-]+\.png\1/g, "/placeholders/avatar.svg"],
  [/(["'`])https:\/\/avatar\.vercel\.sh\/[^"'`]*\1/g, "/placeholders/avatar.svg"],
  [/(["'`])https:\/\/images\.unsplash\.com\/[^"'`]*\1/g, "/placeholders/image.svg"],
]

export function rewriteRemoteAssets(code: string): { code: string; count: number } {
  let count = 0
  let out = code
  for (const [re, local] of RULES) {
    out = out.replace(re, (_all, q: string) => {
      count++
      return `${q}${local}${q}`
    })
  }
  return { code: out, count }
}
