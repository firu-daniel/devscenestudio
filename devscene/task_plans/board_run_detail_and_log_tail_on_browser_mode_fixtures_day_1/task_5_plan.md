### Task 5 — Fixture adapter answers `getRunDetail` asynchronously and exports its repo

**Goal:** Make the browser-mode adapter implement the new verb the way IPC would. It answers `getRunDetail(repo, branch)` asynchronously for every scenario, with `ok({ run, issue })` for a run it knows and `err` for an unknown branch, from the run's **current** state rather than the stale snapshot. It also exposes the fixture repo id for the composition root, and gives the two `StudioApi` fakes under `src/renderer/studio/__tests__/` the new member so they type-check again.

**Depends on:**

- **Task 1**: `StudioApi.getRunDetail: (repo: RepoId, branch: string) => Promise<Result<RunDetail, RunDetailError>>`, a required `readonly` member, so every full `StudioApi` literal must carry it. `ok` / `err` come from `src/shared/domain/result.ts`, `RunDetail = { run: Run; issue: Issue | null }` from `src/shared/domain/run-detail.ts`, and `RunDetailErrorCode.NotFound = "not_found"` from `src/shared/domain/enums/runs/run-detail-error-codes.ts`.
- **Task 4**: every scenario `Run` carries `issue`, and `busyBoard` and `parkedRun` link runs to Issues in their snapshots.

**Where this layer stops.** The adapter answers reads and plays pushes. Caching, retries and invalidation are TanStack Query's (**Task 7**, **Task 11**). Choosing the repo the app shows is the composition root's (**Task 14**, `src/renderer/main.tsx`), which reads the export added here through its existing dynamic import.

### Targets

- `src/renderer/studio/fixture.ts`
- `src/renderer/studio/__tests__/fixture.test.ts`
- `src/renderer/studio/__tests__/studio.test.ts`
- `src/renderer/studio/__tests__/ipc.test.ts`

**Work:**

- [ ] `fixture.ts`, current state: each adapter keeps its own `Map<string, Run>` (by branch) and `Map<number, Issue>` (by number), seeded from the scenario's snapshots. Every runs or Issues event this adapter **delivers** updates them (`snapshot` replaces, `upsert` sets, `remove` deletes, `status` ignored). Do this by wrapping the callback handed to `play`, so the state tracks what subscribers have seen. Two subscriptions applying the same event leave the same state.
- [ ] `fixture.ts`, `getRunDetail(repo, branch)`: returns a promise that resolves on a `setTimeout(…, 0)` (asynchronous like IPC, never synchronously).
  - For a known branch: `ok({ run, issue })` with `issue` the tracked Issue whose number is `run.issue`, or `null`.
  - For an unknown branch: `err({ code: RunDetailErrorCode.NotFound, message })`, where the message names the branch and the scenario. The `FIXTURE_MARKER` prefix is not needed here: this is an expected failure, not a broken seam.
  - The resolved value goes through `freezeCopy`, like every delivery.
  - The header comment gains one sentence on the verb.
- [ ] `fixture.ts`, repo export: `export { FIXTURE_REPO } from "./fixtures/common"` (one named re-export, not a barrel module), with a comment that `main.tsx` reads it through the same dynamic import that loads the adapter, so the Electron build stays fixture-free.
- [ ] `fixture.test.ts`, a `getRunDetail` describe under fake timers:
  - it is asynchronous: not settled before timers advance;
  - for every scenario, every snapshot run's detail is `ok` with that run;
  - the `busyBoard` logging run's detail carries its linked Issue, and a run with `issue: null` gets `issue: null`;
  - an unknown branch gives `err` with code `not_found`;
  - after a `busyBoard` runs subscription has delivered the timed upsert (`?speed=0`), `fixture/card-001`'s detail shows phase `running`;
  - the resolved value is frozen;
  - `FIXTURE_REPO` is exported.
  - Every existing case stays as written.
- [ ] `studio.test.ts` and `ipc.test.ts`, the existing `StudioApi` fakes: Task 1's required member makes both literals fail `tsc -b`, and no other task owns these files.
  - `studio.test.ts`, `const fake = (electron: string): StudioApi => ({ … })`: add `getRunDetail: () => Promise.resolve(err({ code: RunDetailErrorCode.NotFound, message: "fake" }))`.
  - `ipc.test.ts`, `const studio: StudioApi = { … }` in "returns the preload's window.studio": add the same member.
  - Import `err` from `../../../shared/domain/result` and `RunDetailErrorCode` from `../../../shared/domain/enums/runs/run-detail-error-codes`. No case's behaviour or assertion changes; the member is never called.

**Verification:**

- `src/renderer/studio/__tests__/fixture.test.ts`, `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/__tests__/ipc.test.ts` pass (this task's own edited tests).
- The typecheck no longer reports `src/renderer/studio/fixture.ts`, `src/renderer/studio/__tests__/studio.test.ts` or `src/renderer/studio/__tests__/ipc.test.ts`. Remaining errors name only `src/renderer/__tests__/App.test.tsx` (Task 14) and `src/preload/preload.ts` (Task 16).
  - **Deviations from plan:** Evidence downgrade. `bash devscene-scripts/typecheck.sh` was run from the repository root and ended `FAIL: typecheck (exit 2)`. The failing checks were `tsc -b` TS1360 in `src/preload/preload.ts` (the `studioApi` literal has no `getRunDetail`; Task 16 owns it) and TS2345 in `src/renderer/__tests__/App.test.tsx` (the fake passed to `installStudio` has no `getRunDetail`; Task 14 owns it). Neither file is part of this unit's change, and no error names a Task 5 target. `prettier --check .` passed. The script's `npm run check` runs `tsc -b && eslint .`, so ESLint did not run once `tsc -b` failed: lint for this unit's files has not been executed. The Run gates phase's whole-tree typecheck run verifies both.
