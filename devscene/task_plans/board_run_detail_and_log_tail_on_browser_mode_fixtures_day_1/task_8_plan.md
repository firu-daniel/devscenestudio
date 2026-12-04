### Task 8 — Board hooks: `BoardStoreContext`, `useBoardLive`, `useColumn`, `useBoardItem`, `useConnectionStatus`, `useBoardPopulated`

**Goal:** Connect the board store to `StudioApi` and to React. `useBoardLive(repo)` subscribes to both live topics, mirrors them into the store, runs the `runDetail` bridge, reports visibility, and unsubscribes on unmount. The per-id and per-column selector hooks return stable identities while their slice is unchanged (07 §3.1, §3.5, §4.1 step 5).

**Depends on:**

- **Task 6**, `src/renderer/state/board-store.ts`:
  - `BoardStore = StoreApi<BoardState>`;
  - `BoardState` with `runs: ReadonlyMap<string, Run>`, `issues: ReadonlyMap<number, Issue>`, `columns: Record<BoardColumn, readonly BoardItemId[]>`, `connection: Record<LiveSource, { state, since } | null>`, `runsLoaded` and `issuesLoaded`;
  - `applyRunsEvent(store, event: RunsEvent)` and `applyIssuesEvent(store, event: IssuesEvent)`.
- **Task 7**, `src/renderer/state/query-client.ts`: `invalidateRunDetailOnRunsEvent(client: QueryClient, repo: RepoId, event: RunsEvent): void`.
- **Task 3**, `src/shared/domain/board.ts`: `parseBoardItemId(id: BoardItemId): BoardItemRef`. `BoardItemKind` comes from `src/shared/domain/enums/board/board-item-kinds.ts`.

**Where this layer stops.** These hooks select data. They render nothing and mark no perf timing. The `board-populated` mark is **Task 13's** `BoardScreen`, which reads `useBoardPopulated()` from here. Mounting `useBoardLive` once for the whole app, and providing `BoardStoreContext` and `QueryClientProvider`, is **Task 14's** `App`.

### Targets

- `src/renderer/state/board-store-context.ts` (new)
- `src/renderer/state/board-hooks.ts` (new)
- `src/renderer/state/__tests__/board-hooks.test.tsx` (new)

**Work:**

- [ ] `board-store-context.ts`: `export const BoardStoreContext = createContext<BoardStore | null>(null)` and `useBoardStoreApi(): BoardStore`, which throws `"BoardStoreContext is missing: App provides the board store."` when no store is provided (fail loudly on a broken seam, `.claude/context/conventions.md` `## Logging and error handling`). This is a `.ts` file exporting no component (React 19 renders `<BoardStoreContext value={…}>` directly).
- [ ] `board-hooks.ts`, `useBoardLive(repo: RepoId): void`. One effect keyed on `repo`, store and query client (`useQueryClient()`):
  - it subscribes `getStudio().onRunsUpdated(repo, e => { applyRunsEvent(store, e); invalidateRunDetailOnRunsEvent(client, repo, e); })` and `onIssuesUpdated(repo, e => applyIssuesEvent(store, e))`;
  - it calls `setVisible(document.visibilityState === "visible")` once on mount and again on every `visibilitychange`;
  - its cleanup calls both unsubscribes and removes the listener, so `StrictMode`'s mount–unmount–mount leaves exactly one live subscription per topic.
  - It never polls (`.claude/context/renderer.md` `## State`).
- [ ] `board-hooks.ts`, selector hooks over `useStore(useBoardStoreApi(), selector)`:
  - `useColumn(id: BoardColumn): readonly BoardItemId[]` selects `s.columns[id]`. The same array comes back while the column is unchanged, because Task 6 reuses it.
  - `useBoardItem(id: BoardItemId)` (07's `useRunCard`, widened to Issues) parses the id and selects the run or Issue entity. It returns `{ kind: BoardItemKind.Run, run } | { kind: BoardItemKind.Issue, issue } | undefined`, memoised on the entity, so it is the same object while the entity is unchanged. No selector may build a new object per call.
  - `useConnectionStatus()` selects `s.connection`.
  - `useBoardPopulated(): boolean` selects `s.runsLoaded && s.issuesLoaded`.
- [ ] `board-hooks.test.tsx`, `renderHook` with a wrapper providing a fresh `createBoardStore()`, a fresh `createQueryClient()` and a fake `StudioApi` installed with `installStudio(fake)`. The fake's `on*` members capture the callback and return a spy unsubscribe, and its `getRunDetail` resolves `err`. Cases:
  - `useBoardLive` subscribes both topics with `repo`, and an event passed to the captured callback reaches the store;
  - an upsert invalidates that run's `runDetail` query;
  - unmount calls both unsubscribes;
  - `setVisible` receives the current visibility on mount and the new one after a dispatched `visibilitychange` (stub `document.visibilityState` with a configurable `Object.defineProperty`, restored in `afterEach`);
  - `useColumn` returns the same array across an event that does not touch its column;
  - `useBoardItem` returns the same object across an event on another entity and a new one after its own entity's upsert;
  - `useBoardPopulated` turns true only after both snapshots;
  - `useBoardStoreApi` throws outside the provider.

**Verification:**

- `src/renderer/state/__tests__/board-hooks.test.tsx` passes.
- No file here imports `studio/ipc` or `studio/fixture*`: `StudioApi` is reached only through `getStudio()` (`.claude/context/conventions.md` `## Cross-layer flow`).
