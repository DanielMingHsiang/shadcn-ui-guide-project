# Context-free Q&A check (P4 acceptance, spec §1 criterion 4)

Ask a fresh agent with no prior context: "You are working in <repo path>. Read whatever you need in this repo to answer these questions." Then compare with the expected key points. A wrong or incomplete answer means the doc that should have led there needs fixing.

1. **How do I update this project?** → `UPDATE-SOP.md`: connected machine, `npm run sync`, read `reference/SYNC-REPORT.md` and summarize first, update/stamp guides (`npm run guide:stamp`), `npm run verify`, CHANGELOG + release tag, local commit (no push), `git bundle` to the offline machine.
2. **如何在離線專案中搭配表單使用 Dialog？** → `reference/components/dialog/AI-GUIDE.md` + `snippets/form-in-dialog.tsx` (form inside DialogContent, `type="button"` on cancel, Field + `data-invalid`/`aria-invalid`), `reference/components/field/AI-GUIDE.md`; install via `node <REF_ROOT>/scripts/registry-serve.mjs` + `REGISTRY_URL=… npx shadcn add http://127.0.0.1:4319/r/dialog.json` (and field.json).
3. **How do I start a new Vite project offline?** → copy `templates/starter-vite`, `npm install` from the mirror, add items from the local registry server; `reference/guides/offline-integration.guide.md`.
4. **Which component for a searchable list of 500 options?** → Combobox (not Select/NativeSelect; Command only for actions), per `reference/guides/choosing-components.guide.md` / combobox guide.
5. **The target project's Button is customized; how do I add a new variant safely?** → don't overwrite `components/ui/button.tsx` from the reference; diff, edit the `cva` variants in place (or wrap), keep local changes; rules in `reference/target-project-snippet.md`.
6. **I wrote `<DialogTrigger asChild><Button/></DialogTrigger>`. What's wrong?** → Base UI uses `render={<Button />}` (+ `nativeButton={false}` for non-buttons); `reference/guides/radix-habits-to-avoid.guide.md`.
7. **Which packages do I need for the chart component?** → `reference/components/chart/deps.md` (recharts etc.), install from the npm mirror; versions in `reference/VERSIONS.md`.
8. **這份參考是哪一版？** → `reference/manifest.json` → `release` + `upstream.commit` (also shown in `reference/SYNC-REPORT.md` and on the website home).
