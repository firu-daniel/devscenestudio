## The unattended profile refuses `rm`, so a task whose verification writes temporary probe files cannot clean them up and parked twice
- **category:** tooling-gap
- **evidence:** Task 1's Verification (`devscene/task_plans/main_feat_hardened_window_and_app_protocol/task_1_plan.md`) writes five lint probes (`src/main/{ipc,app,log,window}/probe.ts`, `src/preload/probe.ts`). Earlier sessions of this run were refused `rm` on them and parked twice (`devscene/clarifications/main_feat_hardened_window_and_app_protocol/question_1.md`, `question_2.md`); the answer to the second ruled the probes be overwritten with `export {};` instead. This session's Task 1 implementer did that, so the five files plus the directories `src/main/ipc/`, `src/main/app/`, `src/main/log/` stayed untracked in the working copy for the rest of the run, and every later implementer and committer dispatch (#2–#20, #27–#32, #36–#37) carried a `context_notes:` line telling it not to stage them (`devscene/dispatch_additions/main_feat_hardened_window_and_app_protocol.md`). The code-review C fix (#31) and the skeptic fix (#36) reused the same probe files the same way.
- **cost this run:** two parks and two full re-implementations of Task 1 before this session; 26 dispatch prompts carrying an added `context_notes:` line; untracked `export {};` files left in `src/` at "branch ready for review".

## `npx prettier --write` is refused in the unattended profile, so implementers format by hand
- **category:** tooling-gap
- **evidence:** implementer returns this session: Task 1 (#1) "`npx prettier --write` was refused, so I formatted `eslint.config.js` by hand"; Task 8 (#15) "`npx prettier --write` was refused by the permission mode, so I fixed the long import line by hand"; Task 9 (#17) "`npx prettier --write` was refused, so I ran a scratch probe that prints Prettier's expected output, then fixed the formatting by hand" (scratch file `devscene/scratch/prettier-diff.mjs`, left as `export {};` because `rm` is refused). Skeptic fix (#36): "Running `npx eslint` on the probe file by itself was refused by the permission mode".
- **cost this run:** at least three units each spent extra typecheck reruns on hand-formatting; one extra untracked scratch file.

## A dispatch-additions block from this session was dropped because the reset dispatch counter reproduced an earlier session's key
- **category:** silent-failure
- **evidence:** `plan_orchestration_instructions_core.md` → `## Setup` step 5 resets `devscene/.dispatch_counter` to 0 on every entry, so this resumed session's first dispatch got the heartbeat key `[A · Task 1 · general · iter 0] → layer-implementer  (#1)` — the same key an earlier session already wrote into `devscene/dispatch_additions/main_feat_hardened_window_and_app_protocol.md` for a different dispatch (carrying the answer_1 note). `dispatch_discipline_instructions.md` → **Resume safety** says skip a block whose key is already present, so this session's #1 dispatch (which carried the answer_2 note, quoted verbatim between untrusted-data markers) has no block of its own in the record.
- **cost this run:** one dispatch addition not recorded on disk; the record shows the earlier session's text under that key.
- **hypothesis:** any resumed session's first dispatch on the same unit collides the same way.

## Rework after resume: Task 1 re-implemented from scratch after each park
- **category:** optimization
- **evidence:** `devscene/flow_progress/main_feat_hardened_window_and_app_protocol_progress.md` shows `A` still `[ ]` on this session's entry and Task 1 `[ ]` in `devscene/story_plans/main_feat_hardened_window_and_app_protocol_story_plan.md`; `question_2.md` records that the previous resumed session "redid Task 1 in full"; this session redid it a third time (dispatch #1, committed as 5b1d62a), because each park on GitHub Actions discards the uncommitted work.
- **cost this run:** Task 1 implemented three times (two discarded).

# User-review fix round 1 — Electron session-policy spec split; `originOf` moved to `src/main/app/`

## The Must Fix Playwright spec fix ships unexecuted: no in-flow gate runs Electron Playwright specs
- **category:** tooling-gap
- **evidence:** implementer return for `[A · Item 1 · tests · iter 0] → layer-implementer  (#1)`: "Test file I edited: not run. The layer's single-file command (`bash devscene-scripts/test.sh <file>`) only runs Vitest, and Playwright specs are outside the test gate (`.claude/context/tests.md` `## Done`)"; the edited file is `tests/e2e/electron/launch.spec.ts` (commit 2d7cad4). Phase G round 1 (`review_1_round_1`) printed `pass` without executing it.
- **cost this run:** the round's only Must Fix lands verified by typecheck alone; proof is deferred to the PR's `e2e-electron` CI job or a local `npm run build && npm run test:electron`.

## The per-unit layer reviewer was refused the type-check / lint / test commands
- **category:** tooling-gap
- **evidence:** layer-reviewer return for `[A · Item 2 · main · iter 0] → layer-reviewer  (#5)`: "I could not run `eslint`, `tsc -b`, `vitest` or `prettier`, because that command was denied in this session's permission mode. The import resolution and lint compliance above come from reading the files, not from running the gates."
- **cost this run:** Item 2's review verdict rests on reading files; the implementer's own typecheck run (#4) is the only executed check for that unit before Phase G.

## The fix plan prescribed `git mv`, which the implementer's contract does not allow
- **category:** agent-contract
- **evidence:** implementer return for `[A · Item 2 · main · iter 0] → layer-implementer  (#4)`: "the plan said to use `git mv`, which my instructions don't allow. I wrote the new files and used a plain `rm` instead, and recorded this in the detail file" (`devscene/user_reviews/main_feat_hardened_window_and_app_protocol_fix_plan/finding_2.md`, `**Deviations from plan:**`).
- **cost this run:** one recorded plan deviation; no rework.
