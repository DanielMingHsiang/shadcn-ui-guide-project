# Overrides

Authored replacements for generated files that need manual adaptation (e.g. charts using the Radix `Select` API).

- Path mirrors the generated path: `overrides/registry/charts/chart-area-interactive.tsx` replaces `registry/charts/chart-area-interactive.tsx`.
- First line must be `// override-of: <sha256>` where `<sha256>` is the hash of the rewritten upstream file it replaces. Print it with `npm run sync -- --upstream-dir <clone> --print-hash <generated path>` (computed in memory from upstream, so an existing override does not affect it).
- An override can also replace a quarantined file (e.g. a demo whose site-only import you rewrote by hand); it is then imported normally.
- When upstream changes that file, sync still applies the override but reports it as `stale` in `reference/SYNC-REPORT.md`; re-check the override against the new upstream and update the hash.
