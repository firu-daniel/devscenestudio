### Task 14 — Hash routes, the new `App` with providers and versions footer, and the composition root

**Goal:** Replace the placeholder `App` (versions only) with the real app:

- React Router 8 hash routes, `#/` for the board and `#/run/:branch` for the detail, with `?scenario=` kept before the `#` (07 §2 row 24, "check on Day 1");
- the store and query-client providers;
- one app-wide `useBoardLive(repo)`;
- the versions line moved into a footer.

Wire it from `src/renderer/main.tsx`, the composition root.

**Depends on:**

- **Task 13**: `BoardScreen()` in `src/renderer/features/board/BoardScreen.tsx`.
- **Task 11**: `RunDetailRoute({ repo }: { repo: RepoId })` in `src/renderer/features/run-detail/RunDetailRoute.tsx`, plus `RUN_DETAIL_ROUTE = "/run/:branch"`, `BOARD_PATH = "/"` and `runDetailPath(branch)` (which `encodeURIComponent`s the branch) in `src/renderer/features/run-detail/paths.ts`.
- **Task 8**: `BoardStoreContext` (`src/renderer/state/board-store-context.ts`) and `useBoardLive(repo: RepoId): void` (`src/renderer/state/board-hooks.ts`).
- **Task 7**: `createQueryClient(): QueryClient` (`src/renderer/state/query-client.ts`).
- **Task 6**: `createBoardStore(): BoardStore` (`src/renderer/state/board-store.ts`).
- **Task 5**: `src/renderer/studio/fixture.ts` exports `FIXTURE_REPO` beside `createFixtureStudio`.
- **Task 1**: `StudioApi.getRunDetail`, which this task's updated `App.test.tsx` fake must implement.

**Where this layer stops.** This task wires and routes. It renders no board or detail content itself. The preload's `getRunDetail` stub is **Task 16's** (`general` layer). After this task the only remaining typecheck error should be `src/preload/preload.ts`: the other renderer `StudioApi` fakes (`src/renderer/studio/__tests__/studio.test.ts`, `src/renderer/studio/__tests__/ipc.test.ts`) were fixed by **Task 5**, and this task leaves them alone.

### Targets

- `src/renderer/routes.tsx` (new)
- `src/renderer/App.tsx`
- `src/renderer/ui/VersionsFooter.tsx` (new)
- `src/renderer/main.tsx`
- `src/renderer/__tests__/App.test.tsx`

**Work:**

- [ ] `routes.tsx`: `export function createAppRouter(repo: RepoId)` returns `createHashRouter([{ path: BOARD_PATH, element: <BoardScreen /> }, { path: RUN_DETAIL_ROUTE, element: <RunDetailRoute repo={repo} /> }])`. The file exports no component (React Refresh lint), and its header comment cites 07 §2 row 24 (hash routing keeps `?scenario=` intact before the `#`).
- [ ] `App.tsx` and `VersionsFooter.tsx`:
  - `App({ repo, queryClient, boardStore }: { repo: RepoId; queryClient: QueryClient; boardStore: BoardStore })` renders `QueryClientProvider` › `BoardStoreContext` › (an unexported `BoardLive` component that calls `useBoardLive(repo)` and renders `null`) + `RouterProvider` with a router created once (`useState(() => createAppRouter(repo))`) + `<VersionsFooter versions={getStudio().versions} />`, in a full-height column layout.
  - `VersionsFooter({ versions }: { versions: RuntimeVersions })` is presentational (`src/renderer/ui/`, props only). It renders `<footer>` with `<p data-testid="versions">{describeVersions(versions)}</p>`, keeping the existing test id.
- [ ] `main.tsx`:
  - `createStudio()` becomes `Promise<{ studio: StudioApi; repo: RepoId }>`. Browser mode takes `{ createFixtureStudio, FIXTURE_REPO }` from the existing dynamic `import("./studio/fixture")`. The Electron branch pairs `createIpcStudio()` with a placeholder repo constant, commented "Day 2's repo picker replaces this". It still never imports fixture code statically.
  - After `installStudio(studio)`, it renders `<App repo={repo} queryClient={createQueryClient()} boardStore={createBoardStore()} />`.
  - `StrictMode` and the `StartupError` fallback are unchanged (`.claude/context/renderer.md` `## The StudioApi seam`).
- [ ] `App.test.tsx`: the fake `StudioApi` gains `getRunDetail`. With a known branch it resolves `ok({ run, issue: null })`, a `Run` literal with `issue: null`. Each case sets `window.location.hash` before render and resets it in `afterEach`. Cases:
  - keep "shows the runtime versions", now found in the footer;
  - at `#/`, the `board` element renders;
  - at `#/run/` + `encodeURIComponent("fixture/slashed-branch")`, the `run-detail` element renders **with the branch `fixture/slashed-branch`**. This is the round-trip of a `/`-containing branch through the real hash router, the story's third top risk. Task 11 already proves the decoding under a memory router; this case proves it under `createHashRouter` itself.
  - The fake's `on*` subscribe callbacks are called with the `repo` passed to `App`.

**Verification:**

- `src/renderer/__tests__/App.test.tsx` passes.
- `main.tsx` is still the only renderer module that imports `./studio/fixture`, through the dynamic `import()` only (lint block in `eslint.config.js`).
- The typecheck's only remaining error, if any, is in `src/preload/preload.ts` (Task 16); `src/renderer/studio/__tests__/studio.test.ts` and `src/renderer/studio/__tests__/ipc.test.ts` were cleared by Task 5.
- **Deviations from plan:** Evidence downgrade. `bash devscene-scripts/typecheck.sh` was run as written and ended `FAIL: typecheck (exit 2)`. Its one `tsc -b` failure is `src/preload/preload.ts(20,3): error TS1360` (the preload object lacks `getRunDetail`), a file outside this unit's change and Task 16's (`general`). Because `npm run check` is `tsc -b && eslint .`, ESLint did not run on this unit's files; a narrowed `npx eslint` over the five changed files was refused by the tool layer, so the lint claims (React Refresh on `routes.tsx`, the `studio/fixture` import ban) rest on reading the code and on `grep -rn "studio/fixture" src/renderer` returning only `src/renderer/main.tsx` (the dynamic `import()`). The script's Prettier step passed (`All matched files use Prettier code style!`). The Run gates phase's whole-tree `<typecheck_cmd>` run verifies `tsc -b` and ESLint once Task 16 lands.
- **Deviations from plan:** The Electron branch's placeholder repo is `ELECTRON_REPO = "devscene/studio" as RepoId` in `src/renderer/main.tsx`; the plan named no value.
