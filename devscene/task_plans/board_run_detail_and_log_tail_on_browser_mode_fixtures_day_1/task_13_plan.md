### Task 13 — `BoardScreen` with the connection indicator and the `board-populated` mark

**Goal:** Assemble the board screen. It shows one `BoardColumn` per entry of `BOARD_COLUMNS`, in order, and a connection status indicator. It marks `performance.mark('board-populated')` once the first runs and Issues snapshots have both rendered (07 §4.1 step 10).

**Depends on:**

- **Task 3**: `BOARD_COLUMNS: readonly { id: BoardColumn; title: string }[]` in `src/shared/domain/board.ts`, which is the only column list.
- **Task 12**: `BoardColumn({ column }: { column: BoardColumnSpec })` in `src/renderer/features/board/BoardColumn.tsx`.
- **Task 8**: `useConnectionStatus(): Record<LiveSource, { state: ConnectionState; since: string } | null>` and `useBoardPopulated(): boolean` in `src/renderer/state/board-hooks.ts`.
- **Task 9**: `markBoardPopulated(): void` in `src/renderer/state/perf.ts`, which marks at most once per page.

**Where this layer stops.** `BoardScreen` does **not** subscribe to live data. `useBoardLive(repo)` is mounted once for the whole app by **Task 14's** `App`, so the detail screen also gets live updates and the `runDetail` bridge. The route that renders this screen at `#/` is Task 14's too.

### Targets

- `src/renderer/features/board/BoardScreen.tsx` (new)
- `src/renderer/features/board/ConnectionStatus.tsx` (new)
- `src/renderer/features/board/__tests__/BoardScreen.test.tsx` (new)

**Work:**

- [ ] `BoardScreen.tsx`: `BoardScreen()` renders `data-testid="board"` with `BOARD_COLUMNS.map(column => <BoardColumn key={column.id} column={column} />)` in a horizontal grid, plus `<ConnectionStatus />` in its header. It adds an effect `useEffect(() => { if (populated) markBoardPopulated(); }, [populated])` with `populated = useBoardPopulated()`. The effect runs after the commit that rendered both snapshots, which is the "have both rendered" the task prompt asks for.
- [ ] `ConnectionStatus.tsx`: `ConnectionStatus()` renders `data-testid="connection-status"`, one entry per `LiveSource` (iterate `Object.values(LiveSource)`) showing its `ConnectionState` or "unknown" before any status event, and the `since` time when present. A `reconnecting` or `stale` state is visually distinct from `live`. Icons are from lucide-react if any (`.claude/context/renderer.md` `## UI, routing and styling`).
- [ ] `BoardScreen.test.tsx`, a fresh `createBoardStore()` through `BoardStoreContext` inside a `MemoryRouter`, and a `vi.spyOn(performance, "mark")`. Cases:
  - three columns render in `BOARD_COLUMNS` order with their titles;
  - `performance.mark("board-populated")` is not called after the runs snapshot alone, is called once after the Issues snapshot, and not again after a later upsert;
  - a `status` event (`watch` → `reconnecting`) applied through `applyRunsEvent` shows in `connection-status`.
  - Clear `board-populated` marks (`performance.clearMarks`) in `afterEach`.

**Verification:**

- `src/renderer/features/board/__tests__/BoardScreen.test.tsx` passes.
- `BoardScreen.tsx` reads the column list only from `BOARD_COLUMNS` and calls no `getStudio()` member.

**Deviations from plan:**

- Evidence downgrade, whole-tree typecheck. `bash devscene-scripts/typecheck.sh` (the configured `commands.typecheck`) ended `FAIL: typecheck (exit 2)`. Failing checks: `tsc -b` TS1360 in `src/preload/preload.ts` (`studioApi` literal lacks `getRunDetail`) and TS2345 in `src/renderer/__tests__/App.test.tsx` (the fake passed to `installStudio` lacks `getRunDetail`). Neither file is in this unit's change, and neither error names a symbol this unit defined: both come from `StudioApi` gaining `getRunDetail` in an earlier task. Because `npm run check` is `tsc -b && eslint .`, ESLint did not run, so this unit's three files are not lint-verified. The `prettier --check .` step passed. The Run gates phase's whole-tree typecheck run verifies this.
- No icons: the plan allows lucide-react "if any", and the state is shown by a coloured dot plus the state text and `data-state`.
