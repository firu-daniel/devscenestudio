# Code Review: renderer_guards_window_studio_lint_ban_no_fixture_code_in_th

## Context

**Branch:** `renderer_guards_window_studio_lint_ban_no_fixture_code_in_th`
**Date:** 2026-12-04
**Reviewed:** the whole branch diff against the default branch `dev`. No local `dev` ref exists in this checkout, so the base was `origin/dev` (merge base `6f0291c`). The diff covers:
- Task 1 (`renderer`): `FIXTURE_MARKER` in `src/renderer/studio/fixture.ts`, kept in the browser bundle by prefixing the adapter's two thrown messages, with its test in `src/renderer/studio/__tests__/fixture.test.ts`.
- Task 2 (`general`): the `window.studio` / `self.studio` / `globalThis.studio` ban in `eslint.config.js`, including the `ipc.ts` exemption block and the `policy.ts` block restated under last-block-wins.
- Task 3 (`general`): `scripts/check-fixture-marker.mjs`, the `devscene-scripts/fixture-marker-check.sh` wrapper, and the four new steps in the `.github/workflows/checks.yml` `checks` job. The owner committed the workflow edit by hand, as the `## Run scope` lesson requires.
- The owner's new `devscene/lessons.md` entry.

6 run-artifact files excluded from the reviewed diff.

**Findings.** The diff meets the task prompt's scope:
- The `ipc.ts` exemption still bans the HTML sinks and `createPolicy`.
- The `policy.ts` block keeps the new ban.
- The marker literal appears only in `fixture.ts` and its test.
- The script treats a missing or empty folder as an error (exit 2) and supports the `--expect-present` positive control.
- CI runs both directions.

**Tests.** The required accompanying test is present: the literal is pinned and both prefixed messages are asserted. This review ran no suite. No tree-reading test was added, so no `treeGuards` registration is owed.

**Not run, or not applicable:**
- **Pass 0 (a), the grep sweep:** disabled. This agent's sweep-list regexes are an unfilled stub, which is a configuration gap.
- **Pass 0 (b), the caller check:** `FIXTURE_MARKER`, the one new export, is used in its defining file and its test.
- **Parity:** off (`phases.parity: false`).
- **Pass 2:** no per-unit review folder exists under the supplied `per_task_findings_root`, so it was a no-op.

One documentation finding remains.

---

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the per-item fix loop.** The orchestrator works through the `[ ]` entries from top to bottom. The committing role flips each entry to `[x]` when that fix's commit lands.

1. [ ] **Finding 1** — Record the CI build and fixture-marker steps, and the `dist/` folder coupling, in `.claude/context/conventions.md` _(layer: general)_

---

## Must Fix

_None._

---

## Should Fix

### 1. The cross-layer conventions document still says CI's `checks` job runs only the three gate commands, and nothing ties `dist/renderer` / `dist/browser` to the new fixture-marker check
→ [finding_1.md](renderer_guards_window_studio_lint_ban_no_fixture_code_in_th_code_review/finding_1.md)

---

## Nice to Have

_None._

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference implementation to diverge from, and this section lists no divergences.
