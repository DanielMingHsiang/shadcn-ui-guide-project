export function approxTokens(text: string): number {
  return Math.ceil(text.length / 4)
}
