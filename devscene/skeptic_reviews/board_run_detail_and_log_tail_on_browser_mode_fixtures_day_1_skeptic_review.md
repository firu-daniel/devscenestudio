# Skeptic Review: board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1

## Context

**Branch:** `board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1`
**Date:** 2026-12-04
**Reviewed:** an adversarial pass over the whole-branch diff against `dev`. This checkout has no local `dev` ref, so the diff was taken as `origin/dev...HEAD`: 53 files, +3396 / −39. 26 run-artifact files excluded from the reviewed diff. The pass covered the `shared` domain and contract additions, the renderer state layer (board store, hooks, query client and bridge, `useLogTail`, perf hooks), the board, run-detail and log-tail features, routes, the composition root, the fixture adapter and scenarios, and the preload stub.

**De-duplicated against:** the committed code review (`devscene/code_reviews/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_code_review.md`, Findings 1–3, all fixed) and the architecture review (`devscene/architecture_reviews/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1/review_0.md`). `phases.parity` is `false`, so there is no parity review and check 2's parity leg is inert. No runtime address is assembled on this branch.

**Wiring checked (check 1).** Every new write path or effect has a caller:
- `invalidateRunDetailOnRunsEvent` is called from `useBoardLive`, after `applyRunsEvent`.
- `markBoardPopulated` is called from `BoardScreen`; `countLogTailFrame` from `useLogTail`'s frame publish.
- `setVisible` is called from `useBoardLive`.
- `FIXTURE_REPO` reaches `main.tsx` through the dynamic import.
- The fixture `tracking` maps feed `getRunDetail`.

**Citations checked (check 3).** The 07 citations were spot-checked and resolve, for example §4.1 step 10 for the perf hooks and the §3.1 tree for `externalLinks.ts`. The task prompt's exclusions of `src/main`, `tests/contract/` and Playwright are real.

**Headline:** one net-new Must Fix. The branch tip fails `npm run check` on a lint error in `ConnectionStatus.tsx`. Three fix units recorded it as an out-of-scope evidence downgrade, but no review filed it.

---

## Phase 2 Readiness — Ordered Fix List

1. [ ] **Finding 1** — Make `ConnectionStatus`'s `tone` switch exhaustive so `npm run check` passes _(layer: renderer)_

---

## Must Fix

### 1. `ConnectionStatus`'s `tone` switch fails `@typescript-eslint/switch-exhaustiveness-check`, so `npm run check` is red on the branch
→ [finding_1.md](board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_skeptic_review/finding_1.md)

---

## Should Fix

_None._

---

## Nice to Have

_None._

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference behaviour to re-grade. The plan's deliberate choices were checked against the task prompt's `## Decided` and `## Out of scope`, and each one is authorised there:
- non-navigating `ExternalLink`
- the preload `getRunDetail` stub answering `err`
- no main handler, channel or `tests/contract/` check
- the `busyBoard` scenario test counting cards instead of runs
