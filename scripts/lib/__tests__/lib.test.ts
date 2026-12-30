import { describe, expect, it } from "vitest"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"
import { toPosix, writeText, readText, rel, repoRoot } from "../paths"
import { sha256 } from "../hash"
import { approxTokens } from "../tokens"
import { cmp } from "../sort"

describe("paths", () => {
  it("toPosix converts backslashes", () => {
    expect(toPosix("a\\b\\c.tsx")).toBe("a/b/c.tsx")
  })
  it("rel is posix and relative to repo root", () => {
    expect(rel(path.join(repoRoot(), "registry", "x.tsx"))).toBe("registry/x.tsx")
  })
  it("writeText normalizes newlines and trailing newline", () => {
    const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "t-")), "d", "f.md")
    writeText(f, "a\r\nb\n\n\n")
    expect(fs.readFileSync(f, "utf8")).toBe("a\nb\n")
    expect(readText(f)).toBe("a\nb\n")
  })
})

describe("hash/tokens/sort", () => {
  it("sha256 ignores CRLF vs LF", () => {
    expect(sha256("a\r\nb")).toBe(sha256("a\nb"))
  })
  it("approxTokens", () => {
    expect(approxTokens("12345678")).toBe(2)
  })
  it("cmp is locale independent", () => {
    expect(["b", "B", "a", "_x"].sort(cmp)).toEqual(["B", "_x", "a", "b"])
  })
})
