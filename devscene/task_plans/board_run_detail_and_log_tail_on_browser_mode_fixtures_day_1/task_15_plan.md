### Task 15 — `busyBoard` component test: 300 cards, one timed move, two column lists change identity

**Goal:** Prove the board on the real `busyBoard` stream, as the task prompt's `## Done when` requires. On `busyBoard` with `?speed=0` the board renders 300 cards across the three columns. After the timed upsert, `fixture/card-001` is in In Progress, and **only the two affected columns' item lists change identity**: every other column list and every other card keeps its identity.

**Depends on:**

- **Task 14**: `App({ repo, queryClient, boardStore })` in `src/renderer/App.tsx`. It mounts `useBoardLive(repo)` and renders `BoardScreen` at `#/`.
- **Task 6**: `createBoardStore(): BoardStore`, a Zustand vanilla `StoreApi<BoardState>`, so `boardStore.subscribe((state, prev) => …)` sees every transition. `BoardState` holds `runs: ReadonlyMap<string, Run>`, `issues: ReadonlyMap<number, Issue>` and `columns: Record<BoardColumn, readonly BoardItemId[]>`.
- **Task 7**: `createQueryClient()`.
- **Task 5**: `createFixtureStudio(search)` and `FIXTURE_REPO`, exported from `src/renderer/studio/fixture.ts`.
- **Task 4**: `busyBoard` is 300 cards, and its one timed upsert moves `fixture/card-001` from To Do to In Progress at 1500 ms (at once under `?speed=0`).
- Test ids from Tasks 12–13: `board-card` with `data-card-id` (`run:<branch>` / `issue:<n>`), and `board-column-todo` / `board-column-inProgress` / `board-column-done`.

**Where this layer stops.** This is a test only, and it changes no source file. It lives in `src/renderer/studio/__tests__/` because no renderer module outside `src/renderer/studio/` (and `main.tsx`) may import fixture code. That is the lint ban in `eslint.config.js` and `.claude/context/renderer.md` `## Dependencies`, as the story index's `## Context` records.

### Targets

- `src/renderer/studio/__tests__/busy-board-board.test.tsx` (new)

**Work:**

- [ ] Set up: `installStudio(createFixtureStudio("?scenario=busyBoard&speed=0"))`, `window.location.hash = "#/"`, a fresh `createBoardStore()` and `createQueryClient()`. Before rendering, subscribe to the store and push every `(state, prev)` pair into a list. Render `<App repo={FIXTURE_REPO} queryClient={…} boardStore={…} />`.
- [ ] Assert the board:
  - wait until 300 `board-card` elements are in the document and `fixture/card-001`'s card (`data-card-id="run:fixture/card-001"`) is inside `board-column-inProgress`;
  - every card sits inside one of the three columns, and the three columns' card counts sum to 300.
- [ ] Assert identity on the transition the upsert produced: the recorded pair whose `state.runs.get("fixture/card-001")` is no longer `prev`'s. In that pair:
  - `state.columns.todo !== prev.columns.todo` and `state.columns.inProgress !== prev.columns.inProgress`;
  - `state.columns.done === prev.columns.done`;
  - every other run (`state.runs` entries except `fixture/card-001`) is `toBe` its `prev` entry;
  - `state.issues === prev.issues`.
- [ ] Clean up: unsubscribe the store listener, reset `window.location.hash`, and unmount so the fixture's timers clear.

**Verification:**

- `src/renderer/studio/__tests__/busy-board-board.test.tsx` passes.
- The assertions read identities from the recorded store transitions, not from DOM nodes, which persist across re-renders and would prove nothing.

**Deviations from plan:**

- The upsert transition is selected as the pair where `prev.runs.has("fixture/card-001")` and its entry changed; without the `has` guard the first runs snapshot (empty map → 300 runs) also matches. The test asserts exactly one such pair.
- Evidence downgrade: `bash devscene-scripts/typecheck.sh` (whole tree) failed with `FAIL: typecheck (exit 2)`. Failing check: `tsc -b`, one error, `src/preload/preload.ts(20,3): error TS1360` — `Property 'getRunDetail' is missing` from the preload's `StudioApi` object. It lies outside this unit's change: this unit created only `src/renderer/studio/__tests__/busy-board-board.test.tsx` and defined no symbol in `src/preload` or the contract. Because `tsc -b` failed, the `eslint . --max-warnings 0` half of `npm run check` did not run, so the new file is not lint-verified; `prettier --check .` passed. The Run gates phase's whole-tree typecheck run verifies it.
- The single-file test run passed (1 test); vitest's GitHub Actions reporter then logged `EROFS: read-only file system` writing the step summary under `/home/runner/work/_temp/_runner_file_commands/` — a sandboxed side output outside the run copy, not part of the test result.
