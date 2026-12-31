/** Generated per-item / guide Markdown, matched by exact basename (never a substring like rhf-examples.md). */
const GENERATED_FILE = /(^|[\\/])(docs\.official|api|examples|deps)\.md$|\.official\.md$/

export function isGeneratedReferenceFile(p: string): boolean {
  return GENERATED_FILE.test(p)
}
