### Task 11 — Run detail: `runDetailPath`, `useRunDetail`, `RunDetailScreen`, `RunDetailRoute`, `ExternalLink`

**Goal:** Build the run detail screen. It shows the run's fields and its linked Issue's number and title, read through TanStack Query from `getRunDetail`, with loading and error states and the live log tail embedded. Add the one path builder every link to it uses, and the plain, non-navigating external link the board reuses.

**Depends on:**

- **Task 1**: `getStudio().getRunDetail(repo: RepoId, branch: string): Promise<Result<RunDetail, RunDetailError>>`, with `Result` = `{ ok: true; value } | { ok: false; error }`, `RunDetail = { run: Run; issue: Issue | null }` and `RunDetailError = { code: RunDetailErrorCode; message: string }`.
- **Task 7**: `runDetailQueryKey(repo, branch)` = `["runDetail", repo, branch]` in `src/renderer/state/query-client.ts`. Using that exact key is what lets the bridge invalidate this query when the run is upserted or removed.
- **Task 10**: `LogTail({ repo, branch })` from `src/renderer/features/log-tail/LogTail.tsx`.

**Where this layer stops.**

- This task declares no route. **Task 14's** `src/renderer/routes.tsx` maps `RUN_DETAIL_ROUTE` to `<RunDetailRoute repo={repo} />`.
- The run cards that link here with `runDetailPath(branch)` are **Task 12's**.
- `ExternalLink` is presentational (`src/renderer/ui/`): props only, no `getStudio()`, no `state/` import (`.claude/context/renderer.md` `## Dependencies`).
- Opening external links for real goes through main on Day 2. Here they navigate nowhere.

### Targets

- `src/renderer/features/run-detail/paths.ts` (new)
- `src/renderer/features/run-detail/use-run-detail.ts` (new)
- `src/renderer/features/run-detail/RunDetailScreen.tsx` (new)
- `src/renderer/features/run-detail/RunDetailRoute.tsx` (new)
- `src/renderer/ui/ExternalLink.tsx` (new)
- `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` (new)

**Work:**

- [ ] `paths.ts`: `export const RUN_DETAIL_ROUTE = "/run/:branch"` and `runDetailPath(branch: string): string` = `` `/run/${encodeURIComponent(branch)}` ``. Every fixture branch contains `/`, which must not split the route's single segment. Also `export const BOARD_PATH = "/"`.
- [ ] `use-run-detail.ts`, `useRunDetail(repo: RepoId, branch: string)`. It is `useQuery({ queryKey: runDetailQueryKey(repo, branch), queryFn })`. The `queryFn` awaits `getStudio().getRunDetail(repo, branch)`, returns `value` on `ok`, and on `err` throws `RunDetailQueryError` (an `Error` subclass carrying the `RunDetailError` as `detail` and its `message`), as 07 §3.5 requires ("`queryFn` unwraps `Result` and throws on error"). No `useMutation`: commands are out of scope.
- [ ] `RunDetailScreen.tsx` and `RunDetailRoute.tsx`:
  - `RunDetailScreen({ repo, branch })` renders three states:
    - loading: `data-testid="run-detail-loading"`;
    - error: `data-testid="run-detail-error"` with the error message;
    - success: `data-testid="run-detail"` showing the branch, phase, `updatedAt`, open questions, and the PR number through `ExternalLink` when present. It also shows the linked Issue as `#<number> <title>` (or a "No linked Issue" line when `issue` is `null`), and below them `<LogTail repo={repo} branch={branch} />`.
  - A React Router `Link` to `BOARD_PATH` goes back to the board.
  - `RunDetailRoute({ repo })` reads `useParams().branch` and renders `RunDetailScreen`. A missing param renders the error state.
  - Each file exports components only (React Refresh lint).
- [ ] `ExternalLink.tsx`: `ExternalLink({ href, children })` renders `<a href={href}>` whose `onClick` calls `preventDefault()`, so it navigates nowhere in browser mode or in Electron. The comment notes that Day 2 routes external links through main (07 §3.1 `adapters/electron/externalLinks.ts`).
- [ ] `RunDetailScreen.test.tsx`, a fake `StudioApi` via `installStudio(fake)` and a fresh `createQueryClient()` per case, wrapped in `QueryClientProvider` and a `MemoryRouter`:
  - the loading state shows first;
  - an `ok` detail renders branch, phase and the linked Issue's number and title, plus the `log-tail` element;
  - an `ok` detail with `issue: null` renders the no-Issue line;
  - an `err` renders `run-detail-error` with its message after the one retry. Set `retry: false` on the test client, or advance through the retry;
  - clicking an `ExternalLink` leaves `window.location` unchanged;
  - `runDetailPath("fixture/card-001")` contains no second `/` after `/run/`;
  - `RunDetailRoute` hands `RunDetailScreen` the **decoded** branch. Render it under `<MemoryRouter initialEntries={[runDetailPath("fixture/a:b")]}>` with a `<Route path={RUN_DETAIL_ROUTE}>`, and assert the detail shows `fixture/a:b`. If React Router passes the param through still encoded, `RunDetailRoute` decodes it, and this case proves which.

**Verification:**

- `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` passes.
- `ExternalLink.tsx` imports neither `src/renderer/state/` nor `src/renderer/studio/`.
- `git grep -n '/run/' -- src/renderer ':!**/__tests__/**'` hits only `paths.ts`, so every link to the detail is built through `runDetailPath`.

**Deviations from plan:**

- `RunDetailRoute` does not decode the param: the decoded-branch case passes with `useParams().branch` used as-is, so React Router 8 already decodes it, and decoding again would corrupt a branch containing `%`.
- `RunDetailScreen.tsx` also exports `RunDetailErrorState`, which `RunDetailRoute` renders for a missing `:branch` param so both error paths share one `run-detail-error` element. The linked Issue is rendered through `ExternalLink` as well as the PR.
- The `git grep` verification bullet was run as `grep -rn --exclude-dir=__tests__ '/run/' src/renderer`, because `git grep` does not search the new files while they are untracked. Hits: `paths.ts` only (`RUN_DETAIL_ROUTE`, `runDetailPath`).
- Evidence downgrade: the whole-tree `bash devscene-scripts/typecheck.sh` ended `FAIL: typecheck (exit 2)`. `tsc -b` failed in two files only: `src/preload/preload.ts` (TS1360, `getRunDetail` missing; the preload member is Task 16's) and `src/renderer/__tests__/App.test.tsx` (TS2345, `getRunDetail` missing from its fake; Task 14's). Both are outside this unit's change and match the red window from Task 1 to Task 16 that the story index accepts. Because `check` is `tsc -b && eslint .`, ESLint did not run, so this unit's files have **not been linted**. `prettier --check .` passed. The Run gates phase's whole-tree `<typecheck_cmd>` run verifies both.
- Verification `ExternalLink.tsx imports neither state/ nor studio/` was checked by reading the file: its only import is `import type { ReactNode } from "react"`.
