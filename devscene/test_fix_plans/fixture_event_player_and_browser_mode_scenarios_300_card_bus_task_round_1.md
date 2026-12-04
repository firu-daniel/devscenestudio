# Test Fix Plan: fixture_event_player_and_browser_mode_scenarios_300_card_bus — task round 1

## Context

- **Branch:** `fixture_event_player_and_browser_mode_scenarios_300_card_bus`
- **Log:** `devscene/test_run_logs/fixture_event_player_and_browser_mode_scenarios_300_card_bus/task_round_1.log`
- **Earlier logs:** none (round 1).
- **Summary:** the typecheck gate exited 2 only because the formatter check (`prettier --check .`, run by `devscene-scripts/typecheck.sh` after `npm run check`) could not open eleven root-level dot-paths that the run's sandbox masks; `tsc -b` and `eslint` printed no error, the formatter itself reported every file it could read as formatted, and the test gate (vitest, 57/57 tests in 7 files, plus the build) exited 0.

## Phase 2 Readiness — Ordered Fix List

This list is the **single source of truth** for the fix loop; `[ ]` markers anywhere else in this plan are informational only.

None — no failure in this round is fixable on the branch.

## Must Fix

None.

## Not fixable on this branch

### Typecheck gate — formatter check refused by the sandbox (`none — typecheck (the formatter check)`)

Log lines (ANSI colour codes stripped; absolute paths rewritten to repo-relative form):

```
[error] Unable to read file ".bash_profile":
[error] EACCES: permission denied, open '.bash_profile'
...
[error] Unable to read file ".zshrc":
[error] EACCES: permission denied, open '.zshrc'
All matched files use Prettier code style!
FAIL: typecheck (exit 2)
== run-test-suite.sh: gate typecheck exited 2 ==
```

The same `Unable to read file` / `EACCES` pair is reported for each of: `.bash_profile`, `.bashrc`, `.gitconfig`, `.gitmodules`, `.idea`, `.mcp.json`, `.profile`, `.ripgreprc`, `.vscode`, `.zprofile`, `.zshrc`.

**Reason.** This is a sandbox refusal, not a defect in the tree (`layer-implementer.md` → **A sandbox refusal is the boundary working, in every mode.**). In the current checkout each of those eleven paths is a character device `1, 3` (`/dev/null`) owned by `nobody:nogroup`, created at sandbox start-up — the bubblewrap sandbox's mask over paths its filesystem deny list covers. None of them is tracked by git (`git ls-files` lists none), and none exists in the branch's tree. `prettier --check .` walks the repository root, finds the masks, is refused when opening them, and exits 2 even though it reports `All matched files use Prettier code style!` for every file it could read. The `npm run check` half of the gate (`tsc -b && eslint . --max-warnings 0`) printed no diagnostic, and the gate script's own logic means its status 0 is overridden only by the formatter's exit.

Changing code to sidestep the refusal (for example adding these paths to `.prettierignore`, or narrowing the formatter's file set in `devscene-scripts/typecheck.sh`) is forbidden without an explicit authorisation and is not planned here.

**Operator remedy** (one of):

- Configure the run's sandbox so the formatter check does not meet the masked paths: the named opt-out `sandbox.optOut` with its `reason` in `devscene.config.json`, followed by `devscene init --force`; or
- Answer this plan's park question explicitly authorising a branch change that stops the formatter check from reading these root dot-paths (e.g. listing them in `.prettierignore`), naming this failure — this plan will then convert the entry into a finding carrying an `**Authorised by:**` line.

## Source failures

- **Gate `typecheck` (`commands.typecheck`) — exited 2.** Cause: the formatter check (`prettier --check .`) refused reading eleven sandbox-masked root dot-paths. → `## Not fixable on this branch`. Class: n/a (round 1, no earlier log; first observed this round).
- **Gate `test` (`commands.test`) — exited 0.** Not a failure: 7 test files / 57 tests passed and the build succeeded. The vitest GitHub Actions reporter's `EROFS: read-only file system` when writing its step summary under `<home>/work/_temp/_runner_file_commands/` is a sandbox-refused write that did not affect the gate's exit status; no finding.
