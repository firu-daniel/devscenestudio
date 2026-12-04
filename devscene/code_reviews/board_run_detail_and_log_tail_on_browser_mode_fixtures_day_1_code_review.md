# Code Review: board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1

## Context

**Branch:** `board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1`
**Date:** 2026-12-04
**Reviewed:** the whole branch diff against `dev` (diffed as `origin/dev...HEAD`, merge base `f1866d7`, because this checkout has no local `dev` ref). That is 53 files, +3390 / −39. It covers the `shared` domain additions: `Result`, `Run.issue`, `RunDetail`, `StudioApi.getRunDetail`, `LogRing`, `BOARD_COLUMNS` / `placeBoardItems`, and the two new `as const` enums. It covers the renderer's state layer: the board store, board hooks, query client and bridge, `useLogTail`, and the perf hooks. It covers the board, run-detail and log-tail features, `ExternalLink` and `VersionsFooter`, hash routes, the new `App` and composition root, the fixture adapter and scenarios, and the preload stub, along with every test that ships with them. 21 run-artifact files excluded from the reviewed diff.

Every accompanying test the task prompt's `## Done when` names is present. `LogRing` is covered for wrap-around, capacity, ordering and version. `Result` is covered. Placement is covered, including "an Issue with a run is not a separate item". Every `applyRunsEvent` / `applyIssuesEvent` kind is covered, as are the `getRunDetail` fixture and the invalidation bridge. The `busyBoard` component test checks 300 cards, one timed move, and identity change on only the two affected column lists, read off the store's transitions. The log-tail component test checks the last line under follow and a bounded row count. Whether they pass is the Run gates phase's to establish: this review runs no suite.

The new verb ships without a main handler, channel, schema or `tests/contract/` check, and no Playwright spec drives the new screens. Both omissions follow explicit exclusions in the task prompt ("Nothing in `src/main`", "Playwright e2e specs, `tests/contract/` … later #4 items"). Both prompt lines were opened and confirmed. The story index's `## Context` records the same reasoning.

Pass 0's grep half found only `as RepoId` casts. `src/shared/domain/repo.ts` sanctions these because the type has no mint function yet. The `{} as Record<…>` accumulators are built and filled in the same function. No `console`, skipped or focused test, module mock, or test that reads a file tree was added, so there is no `treeGuards` registration to check. The new-exported-symbol caller check found no un-wired export in `shared` or `renderer/state`.

`phases.parity` is `false`, so no reference-implementation cross-check applies. Pass 2 found the per-unit findings root empty, so nothing was carried over. Three findings are left, none of them Must Fix.

---

## Phase 2 Readiness — Ordered Fix List

1. [x] **Finding 2** — Correct the fixture adapter's header comment: `getRunDetail` answers from the scenario's snapshot updated by delivered events. _(layer: renderer)_
2. [ ] **Finding 3** — Derive `BoardItemId`'s template-literal type from `BoardItemKind` instead of restating `run` / `issue`. _(layer: shared)_
3. [ ] **Finding 1** — Freeze the `Result` and error object the preload's `getRunDetail` stub resolves. _(layer: general)_

---

## Must Fix

_None._

---

## Should Fix

### 1. The preload's `getRunDetail` stub hands over an unfrozen value
→ [finding_1.md](board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_code_review/finding_1.md)

### 2. The fixture adapter's header comment says `getRunDetail` does not read the scenario's snapshot, but it does
→ [finding_2.md](board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_code_review/finding_2.md)

---

## Nice to Have

### 3. `BoardItemId` restates the `BoardItemKind` literals instead of deriving them
→ [finding_3.md](board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_code_review/finding_3.md)

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`: there is no reference implementation, so this section has no divergence call-outs.
