# Code Review: research_board_columns_are_studio_s_roles_are_github_s_enfor

## Context

**Branch:** `research_board_columns_are_studio_s_roles_are_github_s_enfor`
**Date:** 2026-12-04
**Reviewed:** the whole branch diff against `dev` (`defaultBranch`; this checkout has no local `dev` ref, so the diff base is `origin/dev` at `5dd40a4`). That is two research records, both in the `general` (catch-all) layer: `research/architecture-research/07-recommendation.md` (Task 1: §2 row 26, three §6 "Harness asks" rows and one §7 "Deferred mechanisms" row) and `research/product-startup-research/05-harness-integration.md` (Task 2: a dated note under "**Status → board column (normative, owned by the harness, not the app):**"). 5 run-artifact files excluded from the reviewed diff.

**Headline conclusions.**
- **Scope.** No file outside `research/` changes, and no file under `research/*/reviews/` changes. The product 05 table and the sentence after it are byte-identical to `dev`.
- **Tables.** Every new row is one physical line with the cell count of its table's header: §2 has 5 cells, and §6 and §7 have 3 each. No new row has a stray `|`, so each table still renders.
- **Cross-pointers.** 07 §2 row 26 cites `../product-startup-research/05-harness-integration.md` § "Status → board column". The product 05 note links to `../architecture-research/07-recommendation.md#2-resolved-disagreements`, which resolves to `## 2. Resolved disagreements` and names "§2 row 26". The new rows point at each other: row 26 points to §7 and §6, and the §6 and §7 rows point back to "§2 row 26". The "03 §6 "Open issues (To Do)"" citation resolves to `research/architecture-research/03-reactive-data-flow.md` `### 6. Polling gh` → row "Open issues (To Do)".
- **Factual claims.** "`columnOf` lives in Studio's `src/shared/domain/run.ts`" is true (`columnOf`). The note's claim that the product 05 table is Studio's current default placement is also true: `columnOf` maps `Queued` → To Do; `Running`/`Paused`/`Parked`/`ParkLoop` → In Progress; and `Completed`/`Done`/`Failed`/`Stopped` → Done, the same mapping as the table.
- **Scope predicate.** I re-ran the story's entry A search (`git grep -niE 'owned by the harness|board column|approv' -- 'research/**' ':!research/*/reviews/**'`). Its only new hits are inside 07 row 26 and the product 05 note. Every other hit is a story scope-register `no-change` row. A wider search for `columnOf|harness semantics|column mapping|status.to.column|permission` found no other unannotated claim that the harness owns columns, and none that Studio owns permissions or approvals.
- **Commits.** Both task commits use the `chore:` prefix that a story task on a `research_` branch takes. Both subjects are under 72 bytes, and neither commit has a trailer.
- **Gates and tests.** No test is owed: no file the change touches is read by `tsc -b`, ESLint, Vitest or Prettier (`research/` is in `.prettierignore`).
- **Pass 0.** The grep sweep list is an unfilled stub, and no layer source changed. The new-exported-symbol caller check finds no added export.
- **Pass 2.** `per_task_findings_root` (`devscene/task_plan_point_reviews/research_board_columns_are_studio_s_roles_are_github_s_enfor_task_plan/`) does not exist on this branch, so there were no per-unit findings to reconcile.
- **Parity.** `phases.parity` is `false`, so there is no parity cross-check.

No findings.

---

## Phase 2 Readiness — Ordered Fix List

**This section is the single source of truth for the per-item fix loop.** The orchestrator walks the `[ ]` entries below from top to bottom. Only the committing role flips a marker to `[x]`.

_No entries: this review has no fixable findings._

---

## Must Fix

_None._

---

## Should Fix

_None._

---

## Nice to Have

_None._

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference implementation to diverge from and this section is empty.
