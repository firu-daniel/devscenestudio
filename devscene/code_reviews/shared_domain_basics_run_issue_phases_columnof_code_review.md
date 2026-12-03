# Code Review: shared_domain_basics_run_issue_phases_columnof

## Context

**Branch:** `shared_domain_basics_run_issue_phases_columnof`
**Date:** 2026-12-03
**Reviewed:** the whole branch diff against the default branch `dev`. The local checkout has no `dev` branch, so the diff base was `origin/dev`. The branch adds four new files in the `shared` layer from Task 1: `src/shared/domain/repo.ts` (`RepoId`), `src/shared/domain/issue.ts` (`Issue`), `src/shared/domain/run.ts` (`RUN_PHASES`, `RunPhase`, `BOARD_COLUMNS`, `BoardColumn`, `RunPullRequest`, `Run`, `columnOf`) and `src/shared/domain/__tests__/run.test.ts`. 4 run-artifact files were excluded from the reviewed diff.

**Headline conclusions:**

- **Mapping.** The nine phase literals and the `columnOf` mapping match the cited table, `research/product-startup-research/05-harness-integration.md` → "Status → board column", line for line.
- **Exhaustiveness.** `columnOf` is an exhaustive `switch` with no `default`. The test is driven by a `Record<RunPhase, BoardColumn>` table, so a phase added later without a column fails to compile.
- **Layer rules.** Every interface property is `readonly`. The domain files import only `./repo`, and only as `import type`. There are no enums, no default exports and no runtime globals beyond ES2024.
- **Tests.** The required accompanying test is present and follows `.claude/context/shared.md` → `## Done`: literal inputs, no mocks. This review runs no test suite; whether the tests pass is for the Run gates phase.
- **Out of scope.** No `src/shared/contract/`, main, renderer, preload or `tests/` file changed, as the story intends.
- **Parity.** `phases.parity` is `false`, so no parity cross-check was done.
- **Pass 0.** The grep sweep (half a) is a no-op: its regex list is still the unfilled stub. The caller check (half b) found `RUN_PHASES`, `BOARD_COLUMNS`, `columnOf`, `RunPhase` and `BoardColumn` used in the test, and `RepoId` used in `issue.ts` and `run.ts`. `Issue` has no reference outside its own file, and `Run` and `RunPullRequest` are referenced only inside `run.ts`. That is the task prompt's own scope: foundation types whose consumers arrive with later Day 1 issues. Making it a finding needs a decision this loop cannot make, so it is raised as a question to the caller rather than filed here.
- **Pass 2.** The per-unit findings root `devscene/task_plan_point_reviews/shared_domain_basics_run_issue_phases_columnof_task_plan/` does not exist, so Pass 2 carried nothing over.

One Nice to Have finding remains.

---

## Phase 2 Readiness — Ordered Fix List

1. [ ] **Finding 1** — Give the research folder for the "02 §2" and "03 §7" citations in the `run.ts` header comment _(layer: shared)_

---

## Must Fix

_None._

---

## Should Fix

_None._

---

## Nice to Have

### 1. The `run.ts` header cites "02 §2" and "03 §7" without saying which research folder they are in
→ [finding_1.md](shared_domain_basics_run_issue_phases_columnof_code_review/finding_1.md)

---

## Out of scope / verified-OK (intentional divergences / call-outs)

`phases.parity` is `false`, so there is no reference implementation to diverge from, and this section has no entries.
