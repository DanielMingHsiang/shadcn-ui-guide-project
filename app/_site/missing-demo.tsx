/** Shown where an official demo exists upstream but was not imported (see reference/SYNC-REPORT.md → Quarantined). */
export function MissingDemo({ name }: { name: string }) {
  return (
    <div data-demo-quarantined={name} className="rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
      Not imported: <code>{name}</code> (upstream demo depends on site-only code). See <code>reference/SYNC-REPORT.md</code> → Quarantined.
    </div>
  )
}
