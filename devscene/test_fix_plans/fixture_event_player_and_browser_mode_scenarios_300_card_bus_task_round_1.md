# Test Fix Plan: fixture_event_player_and_browser_mode_scenarios_300_card_bus — task round 1

## Context

- **Branch:** `fixture_event_player_and_browser_mode_scenarios_300_card_bus`
- **Log:** `devscene/test_run_logs/fixture_event_player_and_browser_mode_scenarios_300_card_bus/task_round_1.log`. It is not present in this checkout at answer time, so the failure lines quoted below, carried over from the initial write, stand in for it.
- **Earlier logs:** none (round 1).
- **Summary:** the typecheck gate exited 2 only because the formatter check failed. `devscene-scripts/typecheck.sh` runs `prettier --check .` after `npm run check`, and the formatter could not open eleven root-level dot-paths that the run's sandbox masks. `tsc -b` and `eslint` printed no error, and the formatter reported every file it could read as formatted. The test gate (vitest, 57/57 tests in 7 files, plus the build) exited 0.
- **Answer mode:** the park answer `devscene/clarifications/fixture_event_player_and_browser_mode_scenarios_300_card_bus/answer_1.md` chose option (a). It explicitly authorises a `.prettierignore` change for this failure, so the entry previously under `## Not fixable on this branch` is now Finding 1.

## Phase 2 Readiness — Ordered Fix List

This list is the **single source of truth** for the fix loop; `[ ]` markers anywhere else in this plan, including the per-finding files, are informational only.

1. [ ] **Finding 1** — Exclude root dot-paths except `.github/` from the Prettier check in `.prettierignore`. _(layer: general)_

## Must Fix

### 1. Exclude root dot-paths except `.github/` from the Prettier check in `.prettierignore`

→ [finding_1.md](fixture_event_player_and_browser_mode_scenarios_300_card_bus_task_round_1/finding_1.md)

## Not fixable on this branch

None remaining.

Park answer consumed: devscene/clarifications/fixture_event_player_and_browser_mode_scenarios_300_card_bus/answer_1.md

## Source failures

- **Gate `typecheck` (`commands.typecheck`) exited 2.** Cause: the formatter check (`prettier --check .`) was refused when reading eleven sandbox-masked root dot-paths. → **Finding 1** (converted from `## Not fixable on this branch` by the park answer). Class: first observed this round (round 1, no earlier log).
- **Gate `test` (`commands.test`) exited 0.** Not a failure: 7 test files with 57 tests passed and the build succeeded. The vitest GitHub Actions reporter hit `EROFS: read-only file system` when writing its step summary under `<home>/work/_temp/_runner_file_commands/`. That write was refused by the sandbox, did not affect the gate's exit status, and yields no finding.
