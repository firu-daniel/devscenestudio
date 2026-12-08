### Task 3 — `BOARD_COLUMNS`, board item ids and the placement function `placeBoardItems`

**Goal:** Make the board's columns and card placement Studio's and data-driven (07 §2 row 26, §7 "Role-dependent board layout"). That means one ordered column list and one placement function, both constants in `src/shared/domain/`, so a later role-dependent layout replaces these constants without the screens changing.

**Depends on:** Task 1, which adds `readonly issue: number | null` to `Run` (`src/shared/domain/run.ts`). Placement reads it: an open Issue whose `number` is some run's `issue` is not a separate card.

**Where this layer stops.** This task decides **where** each item goes and in what order. It holds no state and preserves no identity. Recomputing placement after every event and reusing unchanged column arrays is **Task 6's** board store. Rendering the columns by iterating `BOARD_COLUMNS` is **Task 13's** `BoardScreen`. The column id stays the closed `BoardColumn` enum (`src/shared/domain/enums/runs/board-columns.ts`, unchanged), as the task prompt decides.

### Targets

- `src/shared/domain/board.ts` (new)
- `src/shared/domain/enums/board/board-item-kinds.ts` (new)
- `src/shared/domain/__tests__/board.test.ts` (new)

**Work:**

- [ ] `board-item-kinds.ts`: per the ledger rule (`devscene/lessons.md` `## Code shape`), `export const BoardItemKind = { Run: "run", Issue: "issue" } as const` with the same-named union type, in its own file.
- [ ] `board.ts`, the column list:
  - `interface BoardColumnSpec { readonly id: BoardColumn; readonly title: string }`.
  - `export const BOARD_COLUMNS: readonly BoardColumnSpec[]`, in order `{ id: BoardColumn.Todo, title: "To Do" }`, `{ id: BoardColumn.InProgress, title: "In Progress" }`, `{ id: BoardColumn.Done, title: "Done" }`, frozen.
  - A header comment cites 07 §2 row 26 and §7: columns are a presentation concern owned by Studio, and nothing else lists the three columns by hand.
- [ ] `board.ts`, item ids:
  - ``export type BoardItemId = `run:${string}` | `issue:${number}` ``.
  - `runItemId(branch: string): BoardItemId` and `issueItemId(number: number): BoardItemId`.
  - `type BoardItemRef = { readonly kind: typeof BoardItemKind.Run; readonly branch: string } | { readonly kind: typeof BoardItemKind.Issue; readonly number: number }`.
  - `parseBoardItemId(id: BoardItemId): BoardItemRef`, which splits at the **first** `:` only, because branches may contain `:` and `/`.
- [ ] `board.ts`, placement: `placeBoardItems(runs: Iterable<Run>, issues: Iterable<Issue>): Record<BoardColumn, BoardItemId[]>`.
  - The result record is built by iterating `BOARD_COLUMNS` (not a hand-written three-key literal), every column present, empty when nothing lands there.
  - Each run goes to `columnOf(run)` as `runItemId(run.branch)`.
  - Each Issue whose `number` is no run's `issue` goes to `BoardColumn.Todo` as `issueItemId(number)`.
  - Within a column, run items come first in the order given, then Issue items in the order given.
  - Imports `./run`, `./issue` and `./enums/...` only.
- [ ] `board.test.ts`:
  - `BOARD_COLUMNS` ids, in order, are `todo`, `inProgress`, `done` and cover exactly `Object.values(BoardColumn)`. The titles are To Do / In Progress / Done.
  - Id round-trip through `parseBoardItemId`, including a branch containing `/` and `:`.
  - Placement:
    - a run with `issue: 7` plus an open Issue 7 yields one card, the run's, and **no** `issue:7` item ("an Issue with a run is not a separate item");
    - an Issue with no run lands in To Do;
    - a run linked to an Issue absent from the Issues list still places normally;
    - runs land in `columnOf`'s column;
    - order within a column follows the rule above;
    - empty inputs give three empty columns.

**Verification:**

- `src/shared/domain/__tests__/board.test.ts` passes.
- `git grep -n '"To Do"\|"In Progress"' -- src` hits only `src/shared/domain/board.ts` and its test.

**Deviations from plan:**

- `BoardColumnSpec` and `BoardItemRef` are exported (the plan wrote them unexported); Task 13's `BoardScreen` and Task 6's board store consume them. Each `BOARD_COLUMNS` entry is frozen as well as the array.
- Grep verification run as `git grep -n --untracked '"To Do"\|"In Progress"' -- src`, since the new files are untracked until commit; hits only `src/shared/domain/board.ts` and `src/shared/domain/__tests__/board.test.ts`.
- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` ended `FAIL: typecheck (exit 2)`. `tsc -b` failed in `src/preload/preload.ts`, `src/renderer/__tests__/App.test.tsx`, `src/renderer/studio/__tests__/ipc.test.ts`, `src/renderer/studio/__tests__/studio.test.ts`, `src/renderer/studio/fixture.ts` (TS1360/TS2345/TS2741: `getRunDetail` missing from `StudioApi` implementers) and `src/renderer/studio/fixtures/{busy-board,parked-run,reconnecting}.ts` (TS2741: `Run.issue` missing). All stem from Task 1's contract and `Run` changes (accepted red per `.claude/context/conventions.md` "Creation order for a new verb"), outside this unit's files; no error is under `src/shared`. Because `tsc -b` failed, the script's `eslint . --max-warnings 0` step did not run, so lint of this unit's three files is unverified; `prettier --check .` passed. The Run gates phase's whole-tree typecheck run verifies both.
