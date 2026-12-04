### Task 3 — Add the fixture-marker build check, its `devscene-scripts` wrapper, and the CI `checks` steps

**Goal:** Prove, on every PR, that the Electron renderer build (`npm run build` → `dist/renderer`) contains no fixture code. A small script searches build output for the fixture marker string, and CI's `checks` job runs it two ways:

- on `dist/renderer`, where the marker must be **absent**;
- on `dist/browser` (`npm run build:browser`), where it must be **present**. This positive control makes it impossible for the check to pass vacuously.

Sources: 07 §2 row 14 ("The fixture-marker release assertion is unchanged"), §4.1 steps 2 and 4; 05 §5 ("the packaged renderer bundle has no fixture marker string … That catches fixture code inlined into any chunk"); 06 §2 ("A one-line test asserts `dist/renderer` contains no fixture marker string"). The **packaged-app** release assertion stays on 07 §4.2 step 10 and is not part of this task.

**Depends on:** Task 1, which declares `export const FIXTURE_MARKER = "studio-browser-fixture";` in `src/renderer/studio/fixture.ts` and keeps the literal live in the browser bundle by prefixing the fixture adapter's two error messages with it. This task restates that literal **byte for byte**, `studio-browser-fixture`, and never imports the source: a plain `.mjs` script cannot load `.ts`, and `scripts/` sits outside the renderer project. If the two literals ever drift, the CI positive control on `dist/browser` fails, so drift cannot pass silently.

### Targets

- `scripts/check-fixture-marker.mjs` (new): the check.
- `devscene-scripts/fixture-marker-check.sh` (new): one plain invocation that builds both modes and runs every direction of the check. It is how this task's implementer, and any later run, exercises the check under the run's permission profile.
- `.github/workflows/checks.yml`: the CI steps.

**Work:**

- [ ] **`scripts/check-fixture-marker.mjs` (new; plain ESM JavaScript, linted without type information, Prettier-formatted).**
  - Usage: `node scripts/check-fixture-marker.mjs [--expect-present] <dir>`.
  - Declare `const MARKER = "studio-browser-fixture";`, with a comment naming `FIXTURE_MARKER` in `src/renderer/studio/fixture.ts` as the source the literal must equal.
  - Collect every regular file under `<dir>` recursively, using `readdirSync(dir, { recursive: true, withFileTypes: true })` from `node:fs`. Read each file as a `Buffer` and test it with `buffer.includes(MARKER)`, so binary assets cannot throw.
  - Exit codes:
    - **0** when the expectation holds: by default no file contains the marker; with `--expect-present`, at least one does.
    - **1** when it does not. Print the repo-relative paths of the offending files (default mode), or `no file under <dir> contains the fixture marker` (present mode).
    - **2** on a usage error, a `<dir>` that does not exist or is not a directory, or a `<dir>` with no files. A missing or empty build must never read as "no fixture code".
  - Print one summary line on success, naming the directory, the mode and the file count. Add a header comment citing 07 §2 row 14 and §4.2 step 10, and 05 §5.
- [ ] **`devscene-scripts/fixture-marker-check.sh` (new; `#!/usr/bin/env bash`, `set -uo pipefail`, no `-e`).** Model it on `devscene-scripts/test.sh`.
  - Anchor to the repository root from the script's own location, never from the caller's directory. Copying `test.sh`'s root-resolution block is the expected form.
  - Run these four steps in order, and fail fast on the first that does not give its expected status:
    1. `npm run build`
    2. `node scripts/check-fixture-marker.mjs dist/renderer`, which must exit 0
    3. `npm run build:browser`
    4. `node scripts/check-fixture-marker.mjs dist/browser`, which must exit **exactly 1**, plus `node scripts/check-fixture-marker.mjs --expect-present dist/browser`, which must exit 0
  - Print exactly one verdict line, `PASS: fixture-marker-check` or `FAIL: fixture-marker-check (<step>)`, and exit 0 or 1 to match. It takes no arguments.

  The task prompt's "Done when" names step 4's plain-mode exit-1 check outright ("fails on `dist/browser`"), which is why the wrapper asserts exit 1 rather than just non-zero.
- [ ] **`.github/workflows/checks.yml`: add four steps** to the `checks` job, after `Unit and component tests` and before `Formatting`. Each `run:` is a single command, with no `!` inversion, because the `--expect-present` mode makes inversion unnecessary:
  1. `name: Electron build` → `run: npm run build`
  2. `name: No fixture code in the Electron renderer` → `run: node scripts/check-fixture-marker.mjs dist/renderer`
  3. `name: Browser-mode build` → `run: npm run build:browser`
  4. `name: Fixture marker present in browser mode (positive control)` → `run: node scripts/check-fixture-marker.mjs --expect-present dist/browser`

  Update the header comment so it no longer says the job runs only the gate commands: it now also builds both modes and runs the fixture-marker check (07 §2 row 14). Add no new `uses:`. If one were ever added, it would be pinned to a full SHA (`.claude/context/conventions.md` "Every `uses:` … pins the action to a full commit SHA").
- [ ] **No `package.json` change.** The existing `build` and `build:browser` scripts are the two builds. The check is invoked directly with `node`, as `scripts/require-signing-env.mjs` is.

**Verification:**

- `bash devscene-scripts/fixture-marker-check.sh` prints `PASS: fixture-marker-check`. That one run shows:
  - the Electron build carries no marker;
  - the plain check fails (exit 1) on `dist/browser`;
  - the `--expect-present` control passes on `dist/browser`.

  Together these are the task prompt's "Done when" (passes on `dist/renderer`, fails on `dist/browser`). The wrapper is a `.sh` under `devscene-scripts/`, invoked bare, so the run's script-allowlist guard admits it.
- The exit-2 path, read from the script: a `<dir>` that does not exist, or one with no files, exits 2 and never reaches the exit-0 branch.
- The whole-tree `bash devscene-scripts/typecheck.sh` passes. It covers ESLint on the new `.mjs` and Prettier on the new script and on `checks.yml`. `devscene-scripts/` is Prettier-ignored.
- `grep -n "studio-browser-fixture" scripts/check-fixture-marker.mjs`: every hit is the `MARKER` declaration line, and that value equals Task 1's `FIXTURE_MARKER` byte for byte.
