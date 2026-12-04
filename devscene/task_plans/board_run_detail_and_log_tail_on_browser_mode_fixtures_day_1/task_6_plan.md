### Task 6 — Board store: `createBoardStore`, `applyRunsEvent` / `applyIssuesEvent`, identity-preserving columns

**Goal:** Build the renderer's mirror of main's read-model (07 §3.5; `.claude/context/renderer.md` `## State`). It is a Zustand 5 **vanilla** store, normalised by id, that `applyRunsEvent` / `applyIssuesEvent` update in arrival order. An entity no event names keeps its object identity, and so does every column list whose items did not change.

**Depends on:**

- **Task 1**: `Run` has `issue: number | null`.
- **Task 3**: `src/shared/domain/board.ts` exports `BOARD_COLUMNS: readonly { id: BoardColumn; title: string }[]`, ``BoardItemId = `run:${string}` | `issue:${number}` `` and `placeBoardItems(runs: Iterable<Run>, issues: Iterable<Issue>): Record<BoardColumn, BoardItemId[]>`. The store calls `placeBoardItems` and does not re-implement placement.

**Where this layer stops.** This file holds pushed data only, never request/response data (07 §3.5 "The rule between them"). Subscribing to `StudioApi`, the React hooks and the context are **Task 8's** (`src/renderer/state/board-hooks.ts`, `src/renderer/state/board-store-context.ts`). Invalidating a run's detail query on upsert/remove is **Task 7's** `invalidateRunDetailOnRunsEvent`, which Task 8 calls beside `applyRunsEvent`. This store knows nothing of TanStack Query. The store is a factory, not a module singleton. The composition root (**Task 14**) creates the app's one instance, and tests create their own.

### Targets

- `src/renderer/state/board-store.ts` (new)
- `src/renderer/state/__tests__/board-store.test.ts` (new)

**Work:**

- [ ] `board-store.ts`, state shape, all properties `readonly`:

  ```ts
  interface ConnectionStatus { readonly state: ConnectionState; readonly since: string }
  interface BoardState {
    readonly runs: ReadonlyMap<string, Run>;        // by branch, arrival order
    readonly issues: ReadonlyMap<number, Issue>;    // by number, arrival order
    readonly columns: Readonly<Record<BoardColumn, readonly BoardItemId[]>>;
    readonly connection: Readonly<Record<LiveSource, ConnectionStatus | null>>;
    readonly runsLoaded: boolean;                   // first runs snapshot applied
    readonly issuesLoaded: boolean;                 // first Issues snapshot applied
  }
  type BoardStore = StoreApi<BoardState>;
  ```

  `createBoardStore(): BoardStore` (`createStore` from `zustand/vanilla`) starts empty, with columns from `placeBoardItems([], [])`, connection `null` per source (record built from `Object.values(LiveSource)`, not a hand-written literal), and both flags `false`.
- [ ] `board-store.ts`, `applyRunsEvent(store: BoardStore, event: RunsEvent): void` and `applyIssuesEvent(store: BoardStore, event: IssuesEvent): void`, each an exhaustive `switch` on `event.kind` with no `default`:
  - `snapshot` replaces that map wholesale with a new map built from `items`, and sets its `…Loaded` flag.
  - `upsert` builds a new map with that one key set. An existing key keeps its position, and every other entry is the same object.
  - `remove` builds a new map without that key. A missing key changes nothing, and the state object is not replaced.
  - `status` sets `connection[event.source]` to `{ state, since }`, and leaves `runs`, `issues` and `columns` as the same objects.
- [ ] `board-store.ts`, column identity: after any change to `runs` or `issues`, recompute `placeBoardItems(runs.values(), issues.values())`. For each column, **keep the previous array when the new id list is element-wise equal**, and keep the previous `columns` record when no column changed. A header comment cites 07 §4.1 step 6 ("only two column lists change identity") as the reason. Pushed values are never mutated (`.claude/context/conventions.md` `## Cross-layer flow`, "Wire surface").
- [ ] `board-store.test.ts`, literal `Run` / `Issue` values and a fresh store per case. Each kind for runs and for Issues:
  - snapshot replaces (an entity absent from the new snapshot is gone) and sets its flag;
  - upsert of an existing run changes that entry only, and every other entry `toBe` its previous object;
  - upsert of a new run appends;
  - remove deletes, and the others keep identity;
  - remove of an unknown id leaves the state object identical;
  - status sets only its source and leaves `runs` / `issues` / `columns` `toBe` previous.
- [ ] `board-store.test.ts`, columns:
  - a run moving To Do → In Progress replaces exactly those two column arrays, and `done` `toBe` previous;
  - an upsert that does not change the run's column keeps all three arrays;
  - removing a run linked to an open Issue brings that Issue back into To Do;
  - an Issue linked by a run never appears as an item.

**Verification:**

- `src/renderer/state/__tests__/board-store.test.ts` passes.
- `board-store.ts` imports only `zustand/vanilla` and `src/shared` modules: no `studio/`, no React, no TanStack Query (lint block for `src/renderer/state/**` in `eslint.config.js`).
