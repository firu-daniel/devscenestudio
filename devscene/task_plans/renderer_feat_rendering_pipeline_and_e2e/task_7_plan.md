### Task 7 — Render the linked Issue's body through `SafeMarkdown` on the run detail screen, loaded as a lazy chunk

**Goal:** Render markdown for the first time in Studio: the linked Issue's body on the run detail screen, through `SafeMarkdown` only. Move the detail screen into a lazy chunk so markdown-it and DOMPurify (≈ 53 KB gz) load with it rather than with the board (07 §1 Q5 "lazy-loaded with the detail screen"; 07 §4.1 step 7 "lazy detail chunk").

**Depends on:**

- **Task 1**: `RunDetail.issue: IssueDetail | null`, where `IssueDetail extends Issue { readonly body: string }` holds the raw, untrusted markdown. This task closes Task 1's red typecheck in `RunDetailScreen.test.tsx`.
- **Task 3**: `SafeMarkdown({ markdown }: { markdown: string })` from `src/renderer/markdown/SafeMarkdown.tsx`. It renders `<div data-testid="safe-markdown" className="safe-markdown">` holding sanitised `TrustedHTML`, and prevents navigation on anchor clicks. `src/renderer/markdown/policy.ts` claims its two Trusted Types policies when it loads, which now happens when this lazy chunk loads.

**Where this task stops.** This task places the component and splits the chunk. It does not sanitise; that is Task 3's job, and the body is passed through untouched. It does not change the log tail (Task 8) or the fixture (Task 6, which already answers `IssueDetail` with bodies). **Task 9**'s Playwright spec asserts what this task renders: `run-detail-issue-body` containing `safe-markdown` with a `strong`, an `https:` link and `code` for `busyBoard`'s `fixture/card-002`. **Task 10** asserts the corpus inside `run-detail-issue-body`.

### Targets

- `src/renderer/features/run-detail/RunDetailScreen.tsx`: render the Issue body.
- `src/renderer/routes.tsx`: lazy-load the detail route.
- `src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx`: `IssueDetail` fakes and body assertions.
- `src/renderer/__tests__/App.test.tsx`: the lazy detail route still renders, body included.

**Work:**

- [ ] `RunDetailScreen.tsx`: in `RunDetailBody`, when `issue` is non-null, render `<section data-testid="run-detail-issue-body" className="flex flex-col gap-1">` after the `<dl>` and before `<LogTail>`. It holds an `<h2>` "Issue description" and `<SafeMarkdown markdown={issue.body} />`. When `issue.body.trim()` is empty, render `<p data-testid="run-detail-issue-body-empty">No description.</p>` inside the section instead of `SafeMarkdown`. A run with no linked Issue renders no section. Keep every existing `data-testid` (`run-detail`, `run-detail-branch`, `run-detail-phase`, `run-detail-pr`, `run-detail-issue`, `run-detail-error`, `run-detail-loading`) and the back link unchanged.
- [ ] `routes.tsx`: replace the static `RunDetailRoute` import with React `lazy(() => import("./features/run-detail/RunDetailRoute").then((m) => ({ default: m.RunDetailRoute })))`, rendered as `<Suspense fallback={<p data-testid="run-detail-loading">Loading…</p>}><RunDetailRoute repo={repo} /></Suspense>`. The chunk then holds `RunDetailScreen`, `SafeMarkdown`, `policy.ts`, markdown-it, DOMPurify, `LogTail` and `ansi.ts`. `BOARD_PATH` and `RUN_DETAIL_ROUTE` still come from `./features/run-detail/paths`, a tiny static import. Comment the lazy import with its 07 citation. The module keeps exporting only `createAppRouter`.
- [ ] `RunDetailScreen.test.tsx`: `ISSUE` becomes an `IssueDetail` with a markdown `body` (`"**Steps** to [reproduce](https://example.invalid/r)"`), and `withIssue` takes `IssueDetail | null`. Add the following cases:
  - with a body, `run-detail-issue-body` contains `safe-markdown` with a `strong` "Steps" and an `a[href="https://example.invalid/r"]`;
  - with `body: ""`, `run-detail-issue-body-empty` renders and no `safe-markdown` does;
  - with `issue: null`, there is no `run-detail-issue-body`;
  - a hostile body (`<img src=x onerror=alert(1)>`) renders no `img`.

  Keep the existing cases.
- [ ] `App.test.tsx`: `detailOf(SLASHED)` answers an `IssueDetail` linked Issue with a short markdown body. The round-trip case (already `findByTestId("run-detail")`, so it waits for the lazy chunk) also asserts `within(detail).getByTestId("safe-markdown")` renders that body. The `#/` board cases stay synchronous and unchanged, because the board is not lazy.

**Verification:**

- `bash devscene-scripts/test.sh src/renderer/features/run-detail/__tests__/RunDetailScreen.test.tsx` and `bash devscene-scripts/test.sh src/renderer/__tests__/App.test.tsx` pass.
- `bash devscene-scripts/typecheck.sh` passes over the whole tree with no Task 1 red-window error left.
- `git grep -nE "from \"[^\"]*(markdown/|markdown-it|dompurify|features/run-detail/RunDetail)" -- src/renderer/routes.tsx src/renderer/App.tsx src/renderer/main.tsx src/renderer/features/board src/renderer/state src/renderer/ui` reports no hit: no statically loaded module imports `SafeMarkdown`, `policy.ts`, markdown-it, DOMPurify or the run-detail screen, so the only path to them runs through the `lazy(() => import("./features/run-detail/RunDetailRoute"))` boundary in `routes.tsx` (which the `import(` form, not a `from "…"` clause, carries). The built chunk layout itself (the `studio-purify` literal outside the `index-*.js` entry) is observed in the Run gates build, not run by this unit.
- `git grep -n "SafeMarkdown" -- src/renderer` lists only `markdown/SafeMarkdown.tsx`, its test, and `features/run-detail/RunDetailScreen.tsx` with its test.

**Deviations from plan:**

- `routes.tsx`: the `lazy(...)` call sits inside `createAppRouter`, not at module level. At module level, `bash devscene-scripts/typecheck.sh` failed with `routes.tsx 11:7 error Fast refresh only works when a file only exports components … react-refresh/only-export-components`. `App.tsx` creates the router once (`useState(() => createAppRouter(repo))`), so there is one lazy component per router. The module still exports only `createAppRouter`. The `import(` boundary and its 07 comment are unchanged.
- Evidence downgrade, whole-tree typecheck: `bash devscene-scripts/typecheck.sh` was run from the repository root. Verdict: `FAIL: typecheck (exit 1)`. `tsc -b` passes, so the Task 1 red-window error is gone, and `prettier --check .` passes. The one failing check is ESLint `@typescript-eslint/no-base-to-string` at `src/renderer/studio/fixtures/__tests__/xss-corpus-rows.test.ts` 82:23 (`String(renderMarkdown(payload))`). It is outside this unit's change: Task 5 (`a7964d0`) committed that file, and this unit edited neither it nor `markdown/policy.ts`. It was latent because `npm run check` is `tsc -b && eslint .`, so ESLint never ran while Task 1's red typecheck was open. The Run gates phase's whole-tree `bash devscene-scripts/typecheck.sh` run verifies it.
- `git grep -n "SafeMarkdown" -- src/renderer` also lists `src/renderer/studio/fixtures/index.ts:44`. That hit is a comment Task 6 wrote ("rendered only by `SafeMarkdown`"), not an import. The import-boundary grep reports no hit.
