### Task 7 — One `QueryClient` with 03's defaults and the `runDetail` invalidation bridge

**Goal:** Add requested-data plumbing (07 §2 row 11, §3.5; `.claude/context/renderer.md` `## State`). It consists of a factory for the app's one `QueryClient` with `research/architecture-research/03-reactive-data-flow.md`'s defaults, the `runDetail` query key, and the one bridge that invalidates a run's detail query when that run is upserted or removed.

**Where this layer stops.** This file holds no pushed data and subscribes to nothing. **Task 8's** `useBoardLive` calls `invalidateRunDetailOnRunsEvent` right after `applyRunsEvent` (Task 6) for every runs event. **Task 11's** `useRunDetail` builds its key with `runDetailQueryKey`. **Task 14's** `src/renderer/main.tsx` calls `createQueryClient()` once and `App` provides it through `QueryClientProvider`.

### Targets

- `src/renderer/state/query-client.ts` (new)
- `src/renderer/state/__tests__/query-client.test.ts` (new)

**Work:**

- [ ] `query-client.ts`:
  - `createQueryClient(): QueryClient` with `defaultOptions.queries = { networkMode: "always", retry: 1, staleTime: 30_000 }`, citing 03 and 07 §2 row 11.
  - `runDetailQueryKey(repo: RepoId, branch: string)` returns `["runDetail", repo, branch] as const`.
- [ ] `query-client.ts`: `invalidateRunDetailOnRunsEvent(client: QueryClient, repo: RepoId, event: RunsEvent): void`, an exhaustive `switch` on `event.kind`:
  - `upsert` invalidates `runDetailQueryKey(repo, event.item.branch)`;
  - `remove` invalidates `runDetailQueryKey(repo, event.id)`;
  - `snapshot` and `status` invalidate nothing.

  This is the one bridge of 07 §3.5, stated in a comment. The returned promise is marked `void`.
- [ ] `query-client.test.ts`:
  - `createQueryClient().getDefaultOptions().queries` carries the three defaults.
  - With two cached run-detail queries (seeded with `setQueryData`), an upsert of run A marks only A's query invalidated (`getQueryState(key)?.isInvalidated`), and a remove of B marks only B's.
  - A snapshot or a status event marks neither.
  - A query of the same branch under another repo is not touched.

**Verification:**

- `src/renderer/state/__tests__/query-client.test.ts` passes.
- `query-client.ts` imports nothing from `src/renderer/studio/` and holds no Zustand state.

**Deviations from plan:**

- Evidence downgrade: the whole-tree typecheck failed outside this unit's change. Ran `bash devscene-scripts/typecheck.sh` (`commands.typecheck`, as written) from the repo root; verdict line `FAIL: typecheck (exit 2)`. Failing checks: `tsc -b` TS1360 in `src/preload/preload.ts` (object literal `satisfies StudioApi` lacks `getRunDetail`) and TS2345 in `src/renderer/__tests__/App.test.tsx` (the `installStudio` stub lacks `getRunDetail`). Both come from `StudioApi.getRunDetail` added by an earlier task; neither file is touched by, or imports, `src/renderer/state/query-client.ts`. Because `tsc -b` failed, the `&& eslint . --max-warnings 0` half did not run, so lint over the two new files is unverified here; `prettier --check .` ran and passed. The Run gates phase's whole-tree typecheck run verifies it.
