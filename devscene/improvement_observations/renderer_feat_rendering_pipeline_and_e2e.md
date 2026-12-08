## The plan's corpus staleness: two conventions documents describe a state this branch changed
- **category:** tooling-gap
- **evidence:** the `task-plan-writer`'s first return carried a `## Corpus staleness` section with two `stale-rule` entries. (1) `.claude/context/conventions.md` → `## Not determined`, the "Playwright in CI" item, says no workflow runs Playwright; `.github/workflows/checks.yml` already has the `e2e` job, and this branch adds its first specs under `tests/e2e/browser/`. The `branch-reviewer` return independently named the same stale item. (2) `.claude/context/renderer.md` → `## Layout and naming` lists `src/renderer/markdown/` as only `SafeMarkdown.tsx` and `policy.ts`, and `## State` does not say what the log-tail ring holds; this branch adds `src/renderer/markdown/ansi.ts` and makes the ring hold `TailLine` (`{ seq, spans } | { seq, skipped }`) parsed at ingest.
- **cost this run:** each owes a follow-up restatement — (1) end-to-end suites run in CI's `e2e` job (`npm run test:e2e` on `vite preview`), outside the harness gate; (2) list `ansi.ts` under `markdown/` and state that the renderer's log ring holds `TailLine` parsed at ingest. Fix by hand edit or a supervised `/devscene:analyze` re-run on each document.

## ESLint did not run on Tasks 1–6 because the typecheck wrapper chains it after `tsc -b`, which the plan's accepted red window kept failing
- **category:** silent-failure
- **evidence:** Task 1 (`c8c3b00`) changed `RunDetail.issue` to `IssueDetail`, leaving `tsc -b` red until Task 7 (`127d16b`) by the plan's design. The implementer returns for Tasks 1–6 each report that `bash devscene-scripts/typecheck.sh` failed at `tsc -b` and that ESLint, chained after it with `&&`, never ran. The Task 7 return was the first to reach ESLint and reported `@typescript-eslint/no-base-to-string` at `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` 82:23, introduced by Task 5 (`a7964d0`). The Phase B `branch-reviewer` did not raise it; the Phase C2 `skeptic-reviewer` did (skeptic Finding 1), fixed in `dc2054d`.
- **cost this run:** a lint error rode four commits unseen and cost one extra skeptic fix unit (implementer + committer).
- **hypothesis:** a contract-first red window in one gate silences every gate chained after it in the same wrapper.

## Implementers could not run the formatter or ESLint directly in don't-ask mode
- **category:** tooling-gap
- **evidence:** the Task 5, Task 7 and Task 10 implementer returns each report `npx prettier --write` refused, and the files formatted by hand until `prettier --check` passed; the Task 3 return reports running ESLint directly was refused, so its lint compliance rested on reading `eslint.config.js`.
- **cost this run:** hand-formatting in three units; Task 3's lint state unverified until the Run gates phase.

## No local `dev` ref in the checkout, so agents substituted `origin/dev` for the configured `defaultBranch`
- **category:** tooling-gap
- **evidence:** the Phase B `branch-reviewer` return ("this checkout has no local `dev` branch, so I diffed against `origin/dev`") and the Phase D `statistics-plan-writer` return (`git log dev..HEAD` failed; used `origin/dev..HEAD`). The orchestrator's own Phase-D dispositioned-units derivation used `origin/dev..HEAD` for the same reason.
- **cost this run:** none measurable; each agent disclosed the substitution.

## Every committer return reported untracked sandbox placeholder paths in `git status`
- **category:** tooling-gap
- **evidence:** every `committer` return from Task 1 (`c8c3b00`) onward lists untracked `.bashrc`, `.profile`, `.gitconfig`, `.mcp.json`, `.idea`, `.vscode`, `devscene/.mcp.json` and several `.claude/*` paths that were not in the session-start `git status`, and leaves them unstaged.
- **cost this run:** the working tree was never fully clean at the engine checkpoints; each committer spent a paragraph judging the paths.
- **hypothesis:** the sandbox's deny-list mounts surface as untracked placeholder files in the checkout.

## Row A's `commit_prefix` rule does not say how to read a branch name that carries a layer before its type token
- **category:** agent-contract
- **evidence:** `unit_loop_core.md` row `A` derives the prefix "from the branch name: `feat_` → `feat` … else `chore`"; this branch is `renderer_feat_rendering_pipeline_and_e2e`, which does not begin with `feat_` but carries it as its second segment. The orchestrator passed `commit_prefix: feat` to all eleven task commits (`c8c3b00` … `aa4e445`) as a recorded assumption.
- **cost this run:** none if `feat` was intended; eleven commit subjects to amend at review if `chore` was.

## The plan needed 3 review rounds across its gates
- **category:** optimization
- **evidence:** plan-convergence roots hold 3 round artifacts: `devscene/task_plan_reviews/renderer_feat_rendering_pipeline_and_e2e/` `review_0.md`, `review_1.md` and `devscene/architecture_reviews/renderer_feat_rendering_pipeline_and_e2e/` `review_0.md` (the business-parity gate was off; four further reviewer dispatches — three architecture, one structural — passed clean and wrote nothing). Per the writer's revision returns, `task_plan_reviews` `review_1.md`'s two Must Fix items (a unit-run `npm run build` in Task 7, a unit-run `npm run build:browser` in Task 11) were net-new against `review_0.md`'s one (a visibility wait in Task 10). The Should Fix split is unmeasurable from headings: the findings carry no headings of their own.
- **cost this run:** 11 planning dispatches (4 writer, 4 architecture, 3 structural) against the planning loop's cap.
