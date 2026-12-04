### Task 4 — Fixture scenarios: `Run.issue` everywhere, `busyBoard` as 300 cards of runs and open Issues

**Goal:** Bring every browser-mode scenario up to the new `Run` shape, and reshape `busyBoard` into what the task prompt decides. It keeps 300 **cards**, now about 30–50 open Issues with no run plus runs, some of those runs linked to Issues that are in the Issues snapshot. Its existing guarantees hold: one timed column move, logs on one running run, the #12 scenario tests.

**Depends on:**

- **Task 1**, which adds `readonly issue: number | null` to `Run` in `src/shared/domain/run.ts`. Every `Run` literal here sets it.
- **Task 3**, which exports `placeBoardItems(runs: Iterable<Run>, issues: Iterable<Issue>): Record<BoardColumn, BoardItemId[]>` from `src/shared/domain/board.ts`. The scenario test counts cards with it, rather than restating the placement rule.

**Where this layer stops.** This task changes scenario **data** and its test only. `getRunDetail` on the fixture adapter is **Task 5's** (`src/renderer/studio/fixture.ts`), and that file is not touched here.

### Targets

- `src/renderer/studio/fixtures/busy-board.ts`
- `src/renderer/studio/fixtures/parked-run.ts`
- `src/renderer/studio/fixtures/reconnecting.ts`
- `src/renderer/studio/fixtures/__tests__/scenarios.test.ts`

**Work:**

- [ ] `busy-board.ts`, the cards:
  - Replace `CARD_COUNT` with `CARD_COUNT = 300`, `OPEN_ISSUE_COUNT = 40` (Issues with no run) and `RUN_COUNT = CARD_COUNT - OPEN_ISSUE_COUNT`.
  - Keep `card(i)`'s phase cycle and its comment's invariants: card 0 (`fixture/card-001`) stays `queued` and is the one moved by the timed upsert at 1500 ms; card 1 stays `running` and owns the logs.
  - Every run sets `issue`. Most are `null` (free-text prompt). A regular subset (for example every tenth run, **including card 1**, so the logging run's detail shows a linked Issue) links to an Issue number that is in the Issues snapshot. One run links to a number absent from the snapshot (a closed Issue).
- [ ] `busy-board.ts`, the Issues snapshot:
  - `OPEN_ISSUE_COUNT` Issues with no run. Keep the existing four (101–104) among them, generate the rest deterministically with `issueUrl(n)`.
  - Plus one Issue for every linked number in the snapshot.
  - Numbers are unique.
  - The timed upsert's spread of `card0` carries `issue` through unchanged. Logs, backfill and append constants are unchanged.
- [ ] `parked-run.ts` and `reconnecting.ts`: set `issue` on every `Run`. In `parkedRun`, link `fixture/needs-input` to one new Issue added to its Issues snapshot (the matching small change, so the detail screen of a non-busy scenario also shows a linked Issue). Every other run is `issue: null`. Timelines are unchanged.
- [ ] `scenarios.test.ts`:
  - Rewrite the one `busyBoard` assertion "holds 300 runs filling every board column" as "holds 300 cards filling every board column". The 300 is counted over `placeBoardItems(s.runs.snapshot, s.issues.snapshot)` across all columns, and each column is non-empty. The task prompt's own decision makes the old count of runs untrue, which the story index's `## Context` records.
  - Add a `busyBoard` case: the number of Issue cards is between 30 and 50, at least one run links an Issue that is in the snapshot, and no Issue linked by a run appears as its own card.
  - Every other existing assertion (one timed move, logs on one running run, unique numbers, the per-scenario timeline and log checks, the registry order) stays as written.

**Verification:**

- `src/renderer/studio/fixtures/__tests__/scenarios.test.ts` passes.
- `fixture/card-001` is still the only upsert's branch, still moves from To Do to In Progress, and the log key is still a `running` run.
- The typecheck no longer reports the fixture scenario files. Remaining errors name only `src/renderer/studio/fixture.ts`, `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/__tests__/ipc.test.ts` (Task 5), `src/renderer/__tests__/App.test.tsx` (Task 14) and `src/preload/preload.ts` (Task 16).
