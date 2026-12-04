## Implementers could not run ESLint, so a lint error shipped through its own unit and the branch review
- **category:** tooling-gap
- **evidence:** `commands.typecheck` (`bash devscene-scripts/typecheck.sh`) runs ESLint only after `tsc -b` succeeds, and the story index accepted a red `tsc -b` from Task 1 to Task 16, so ESLint did not run for Tasks 1–15. Direct lint calls were refused in the unattended permission mode: Task 8's return reports `npm run lint` refused; Task 10's reports `npx eslint` and `npm run lint` refused; Tasks 12, 14 and 16 report a direct ESLint/lint call refused. The `@typescript-eslint/switch-exhaustiveness-check` error in `src/renderer/features/board/ConnectionStatus.tsx` landed with Task 13 (commit e0051f4), first surfaced in Task 16's return, was not raised by the Phase B branch review (`devscene/code_reviews/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_code_review.md`), and was raised by the Phase C2 skeptic review (`devscene/skeptic_reviews/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_skeptic_review.md`, Finding 1), fixed in c5cee86.
- **cost this run:** 13 of 16 tasks committed with lint unverified; one extra review-fix cycle in Phase C2 (skeptic review, meta-review, implementer, committer — 5 dispatches).
- **hypothesis:** a lint run scoped to the unit's own files that does not depend on `tsc -b` passing would have caught it in Task 13.

## `prettier --write` refused for implementers; formatting fixed by hand
- **category:** tooling-gap
- **evidence:** Task 2's return: "running `npx prettier --write` on them was refused. I reformatted them by hand". Task 6's and Task 13's returns report the same refusal and a hand fix after `prettier --check .` flagged their files.
- **cost this run:** three units re-ran the whole-tree typecheck after hand-formatting.

## Vitest's GitHub Actions reporter fails to write the step summary on every targeted test run
- **category:** tooling-gap
- **evidence:** the implementer returns for Tasks 1, 4, 5, 6, 7, 9, 13 and 15 each report an `EROFS` error from Vitest's GitHub Actions reporter writing the job step summary outside the run copy (read-only under the sandbox); the test results themselves passed.
- **cost this run:** none to results; each implementer spent part of its return explaining the error as noise.

## Sandbox placeholder files show up as untracked in every committer's `git status`
- **category:** tooling-gap
- **evidence:** every `committer` return this run (Tasks 1–16, the review commits and the finding commits) reports untracked paths not in the start-of-session status — `.bashrc`, `.profile`, `.gitconfig`, `.mcp.json`, `devscene/.mcp.json`, `.idea`, `.vscode` and several `.claude/` entries — matching the sandbox's write-protected path list; each committer judged and excluded them.
- **cost this run:** the tree was never reported clean after a commit; each committer spent effort classifying the paths.
