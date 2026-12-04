### 1. The cross-layer conventions document still says CI's `checks` job runs only the three gate commands, and nothing ties `dist/renderer` / `dist/browser` to the new fixture-marker check

**File:** `.claude/context/conventions.md` — `## Testing bar`, the "**Done means:**" bullet ("the CI `checks` job runs those three on Node 22 and 24"); and `## The `general` layer` → `**Build, packaging and release**`, the first bullet ("Vite builds the renderer (`dist/renderer`, browser mode to `dist/browser`)")

This branch adds four steps to the `checks` job in `.github/workflows/checks.yml`: `npm run build`, `node scripts/check-fixture-marker.mjs dist/renderer`, `npm run build:browser` and `node scripts/check-fixture-marker.mjs --expect-present dist/browser`. It also adds `devscene-scripts/fixture-marker-check.sh`, which runs every direction of the check in one invocation. The conventions document says neither of these things:

- The "**Done means:**" bullet still says the CI `checks` job runs "those three" (`npm run check`, `npm test`, `npm run format`). That is now incomplete.
- The "**Build, packaging and release**" bullet names the two output folders, but does not say that CI depends on them by path.

**Who gets it wrong without the fix:** an implementer whose unit changes `vite.config.ts` `build.outDir` (or the folder layout under `dist/`). They read this document and the `main` layer's note that changing an `outDir` "changes these paths too" (`.claude/context/main.md` → `## Build and runtime`, which names only `src/main/main.ts`). They then update `src/main/main.ts`, run the three gate commands, and treat the unit as done. CI's `checks` job then fails: `scripts/check-fixture-marker.mjs` exits 2 on a missing directory. The repair also needs an edit to `.github/workflows/checks.yml`, which an unattended run cannot push (`devscene/lessons.md` → `## Run scope`). So the implementer needs to know about that edit at planning time, not when CI fails.

**Fix:** edit the two bullets in `.claude/context/conventions.md`. Change nothing else.

1. In `## Testing bar`, replace the "**Done means:**" bullet with:

   ```markdown
   - **Done means:** `npm run check` (`tsc -b` + ESLint), `npm test` and `npm run format` (Prettier check, default options) all pass — the CI `checks` job runs those three on Node 22 and 24. The same job also runs `npm run build` and `npm run build:browser` and the fixture-marker check on each output (below, `**Build, packaging and release**`); `bash devscene-scripts/fixture-marker-check.sh` runs that part locally and prints one `PASS`/`FAIL` line. `research/`, `docs/` and the harness-owned files are outside Prettier. _(`.github/workflows/checks.yml`; `.prettierignore`; `devscene-scripts/fixture-marker-check.sh`)_
   ```

2. In `## The `general` layer` → `**Build, packaging and release**`, add this bullet immediately after the "Vite builds the renderer …" bullet:

   ```markdown
   - **The Electron renderer build carries no fixture code, checked in CI.** `scripts/check-fixture-marker.mjs` searches a build folder for `FIXTURE_MARKER` (`src/renderer/studio/fixture.ts`, restated byte for byte in the script): it must be absent from `dist/renderer` and present in `dist/browser` (the positive control). A missing or empty folder is an error, never a pass. Renaming either output folder means changing the `checks` job steps in `.github/workflows/checks.yml` and `devscene-scripts/fixture-marker-check.sh` too — and a workflow edit is a park point for a hand push, not part of a task commit. _(`scripts/check-fixture-marker.mjs` header comment; `.github/workflows/checks.yml` "No fixture code in the Electron renderer"; `devscene/lessons.md` `## Run scope`; 07 §2 row 14)_
   ```

This is a documentation edit only, so it runs no test. `.claude/`, which holds this file, is outside Prettier (`.prettierignore`).
