### Task 2 — Implement the four new `StudioApi` members in the browser-mode fixture as subscribe-to-nothing stubs, and update the renderer's `StudioApi` test fakes

**Goal:** Make every `StudioApi` implementer and fake under `src/renderer` satisfy the widened contract. The browser-mode fixture adapter implements `onRunsUpdated`, `onIssuesUpdated`, `onLogLines` and `setVisible` with **no events yet**: each `on*` returns an `Unsubscribe` and never calls its callback. The three test fakes gain the same four members, so `src/renderer` compiles again.

**Depends on:** Task 1, which adds these members to `StudioApi` in `src/shared/contract/studio-api.ts` and declares `Unsubscribe` in `src/shared/contract/studio-live.ts`. The exact contract this task implements:

- `onRunsUpdated: (repo: RepoId, cb: (event: RunsEvent) => void) => Unsubscribe`
- `onIssuesUpdated: (repo: RepoId, cb: (event: IssuesEvent) => void) => Unsubscribe`
- `onLogLines: (repo: RepoId, branch: string, cb: (lines: readonly LogLine[]) => void) => Unsubscribe`
- `setVisible: (visible: boolean) => void`

All four are `readonly` properties, and `Unsubscribe` is `() => void`. `RepoId` is `src/shared/domain/repo.ts`'s branded string; it has no mint function, so a test casts a literal (`"owner/repo" as RepoId`).

**Where this layer stops.**

- **No events.** The fixture emits **no** events. It does not even send an empty `snapshot`, because an empty snapshot would claim that the repo has no runs, and the task prompt says "nothing pretends to have data". Timed `snapshot`/`upsert`/`remove`/`status`/`log:lines` events, the `Scenario` fields that hold them, and `?speed=0` all belong to the "Fixture event player and browser-mode scenarios (300-card busyBoard)" issue. `src/renderer/studio/fixtures/index.ts` is not touched.
- **No consumers of the members.** The renderer's `visibilitychange → setVisible` wiring and the Zustand store that consumes `on*` belong to the board/state item.
- **No preload.** The preload is **Task 3's**.

### Targets

- `src/renderer/studio/fixture.ts` — the four members on the returned adapter.
- `src/renderer/studio/__tests__/fixture.test.ts` — cases for the four members.
- `src/renderer/__tests__/App.test.tsx` — its `installStudio({...})` fake gains the four members.
- `src/renderer/studio/__tests__/studio.test.ts` — its `fake(electron)` gains the four members.
- `src/renderer/studio/__tests__/ipc.test.ts` — its `studio: StudioApi` literal gains the four members.

**Work:**

- [ ] **`fixture.ts`:** declare one module-level `const unsubscribeNothing: Unsubscribe = () => {};`, imported with `import type { Unsubscribe } from "../../shared/contract/studio-live"`. `createFixtureStudio` returns:

  ```ts
  { versions: Object.freeze({ ...scenario.versions }),
    onRunsUpdated: () => unsubscribeNothing,
    onIssuesUpdated: () => unsubscribeNothing,
    onLogLines: () => unsubscribeNothing,
    setVisible: () => {} }
  ```

  Omit the unused parameters, so `no-unused-vars` has nothing to flag. Keep the unknown-scenario check, the `Object.hasOwn` guard and the frozen `versions` copy unchanged. Extend the header comment by one sentence: live members subscribe to nothing until the fixture event player issue fills them in.
- [ ] **`fixture.test.ts`:** add a `describe` block for the live members, with three cases:
  - For each of `onRunsUpdated(repo, cb)`, `onIssuesUpdated(repo, cb)` and `onLogLines(repo, "some-branch", cb)` with `cb = vi.fn()`, the call returns a function. After `await Promise.resolve()` and a `setTimeout(0)` tick, `cb` has not been called. **This assertion is the story's "an implementer that fakes data" risk guard.**
  - Calling each returned unsubscribe twice does not throw and returns `undefined`.
  - `setVisible(true)` and `setVisible(false)` return `undefined` and do not throw.

  Import `vi` from `"vitest"` alongside the existing imports. Leave the existing cases unchanged.
- [ ] **`App.test.tsx`, `studio.test.ts` and `ipc.test.ts`:** add the four members to each `StudioApi` literal, as no-op stubs of the same shape: each `on*` is `() => () => {}`, and `setVisible` is `() => {}`. Do not import the fixture into these tests. `App.test.tsx` sits under `src/renderer/__tests__/`, where the lint `renderer.fixtures` ban applies, and `studio.test.ts`/`ipc.test.ts` test seams that must not depend on the fixture. Change no assertion.
- [ ] **No other renderer file changes.** In particular, do not touch `src/renderer/studio/ipc.ts` and `src/renderer/global.d.ts`: both are typed off `StudioApi` and widen with it. Do not touch `src/renderer/main.tsx`.

**Verification:**

- Run the four edited test files through the single-file command, from the repository root:
  - `bash devscene-scripts/test.sh src/renderer/studio/__tests__/fixture.test.ts`
  - `bash devscene-scripts/test.sh src/renderer/__tests__/App.test.tsx`
  - `bash devscene-scripts/test.sh src/renderer/studio/__tests__/studio.test.ts`
  - `bash devscene-scripts/test.sh src/renderer/studio/__tests__/ipc.test.ts`

  All four pass.
- `bash devscene-scripts/typecheck.sh`, whole tree. No error names a file under `src/renderer`. Any remaining error names only `src/preload/preload.ts` (Task 3's), which is the accepted red, recorded as an evidence downgrade.
- `grep -n "cb(\|snapshot\|upsert" src/renderer/studio/fixture.ts` finds no callback call and no event literal: the fixture emits nothing.

**Deviations from plan:**

- Evidence downgrade, whole-tree type check. `bash devscene-scripts/typecheck.sh` ran as written and ended `FAIL: typecheck (exit 2)`. Its one failing check is `tsc -b`: `src/preload/preload.ts(11,3): error TS1360` (`studioApi` missing `onRunsUpdated, onIssuesUpdated, onLogLines, setVisible` against `StudioApi`). That file is outside this unit's change and outside `src/renderer`. It is Task 3's preload, the accepted red this plan names. No error names a file under `src/renderer`. Because the wrapper runs `tsc -b && eslint .`, ESLint did not run, so this unit's lint status rests on nothing. The Run gates phase's whole-tree `bash devscene-scripts/typecheck.sh` run verifies both.
