# Task plan review — iteration 0

## Must Fix
1. **Two `StudioApi` implementers that Task 1 turns red are planned by no task** — `task_5_plan.md` (owning task), plus the remaining-error lists in `task_1_plan.md`, `task_4_plan.md`, `task_5_plan.md`, `task_14_plan.md`, `task_16_plan.md` and the story index (`board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_story_plan.md`).
   Task 1 adds the required member `readonly getRunDetail` to `StudioApi`. Two existing test files build full `StudioApi` object literals with no `getRunDetail`, and the plan targets neither:
   - `src/renderer/studio/__tests__/studio.test.ts`, `const fake = (electron: string): StudioApi => ({ versions, onRunsUpdated, onIssuesUpdated, onLogLines, setVisible })`
   - `src/renderer/studio/__tests__/ipc.test.ts`, `const studio: StudioApi = { versions, onRunsUpdated, onIssuesUpdated, onLogLines, setVisible }` in "returns the preload's window.studio"

   Both fail `tsc -b` once Task 1 lands, and no later task fixes them. Task 16's Verification bullet "The whole-tree typecheck passes with no remaining error from Task 1's contract change" therefore cannot hold. The plan also states the wrong set of red files in several places:
   - `task_1_plan.md` Verification: "remaining errors name only `Run` literals under … `src/renderer/studio/fixture.ts`, `src/renderer/__tests__/App.test.tsx` and `src/preload/preload.ts`"
   - `task_4_plan.md` Verification: "Remaining errors name only `src/renderer/studio/fixture.ts` (Task 5), `src/renderer/__tests__/App.test.tsx` (Task 14) and `src/preload/preload.ts` (Task 16)"
   - `task_14_plan.md`: "After this task the only remaining typecheck error should be `src/preload/preload.ts`", and Verification: "The typecheck's only remaining error, if any, is in `src/preload/preload.ts`"
   - The story index `## Context`: "Every implementer of the contract … stays red until its own task lands: the fixture scenarios (Task 4), the fixture adapter (Task 5), `src/renderer/__tests__/App.test.tsx`'s fake (Task 14) and the preload (Task 16)"

   Because those lists are wrong, an implementer could record these two files' errors as someone else's evidence downgrade. That would carry the red tree through Phase G.
   **Fix:** In `task_5_plan.md`, add `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/__tests__/ipc.test.ts` to `### Targets`. Add one `**Work:**` bullet giving each fake a `getRunDetail` member, for example `getRunDetail: () => Promise.resolve(err({ code: RunDetailErrorCode.NotFound, message: "fake" }))`, and restate Task 1's signature in the task's `**Depends on:**`. Add both files to its Verification as the task's own edited tests. Both files are renderer, and Task 5 already edits `src/renderer/studio/__tests__/fixture.test.ts`. That brings the task to 5 Work bullets, still within budget; re-estimate its points if needed. Another single-renderer-layer task is also fine, as long as it lands before Task 16. Then correct the remaining-red-file lists in `task_1_plan.md`, `task_4_plan.md`, `task_5_plan.md` (its typecheck bullet), `task_14_plan.md` and the story index `## Context` paragraph so they name these two files and the task that fixes them.

## Should Fix
1. **`BoardColumnSpec` is consumed across tasks but the producer does not export it** — `task_3_plan.md`.
   Task 3's Work bullet declares `interface BoardColumnSpec { readonly id: BoardColumn; readonly title: string }` with no `export`. `task_12_plan.md` (`BoardColumn({ column }: { column: BoardColumnSpec })`) and `task_13_plan.md` import it from `src/shared/domain/board.ts`. A literal reading of Task 3 leaves the type unexported. The renderer task cannot then fix that, because `src/shared` is another layer.
   **Fix:** In `task_3_plan.md`, write `export interface BoardColumnSpec …`, and add `BoardColumnSpec` to the list of exports Task 12 and Task 13 rely on.

## Nice to Have
1. **`?scenario=` surviving hash navigation is only commented, never checked** — `task_14_plan.md`.
   The task prompt notes 07 §2 row 24 left `/?scenario=x#/run/…` as "check on Day 1". Task 14 cites it in the `routes.tsx` header comment, but no test asserts it. One `App.test.tsx` case could set `?scenario=…` in `window.location.search` (via `history.replaceState`), navigate from `#/` to a run detail link, and assert that `window.location.search` is unchanged.
