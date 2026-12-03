# Branch statistics: shared_domain_basics_run_issue_phases_columnof

## Summary

- `success_rate`: **`0%`** — headline metric.
- `story_points_total`: `15` — denominator (sum of every task's `_(points: <N>)_` story-point estimate in the story index's `## Phase 2 Readiness — Ordered Fix List`).
- `issue_cost_total`: `15` — subtraction (sum of each user-review observation's severity weight, in story-point units).
- `story_plan_tasks`: `1` — retained raw count of `## Phase 2 Readiness — Ordered Fix List` task entries.
- `user_review_issues`: `3` — retained raw count of observations across all `shared_domain_basics_run_issue_phases_columnof_review*.md` user-review files.

Formula:

```
success_rate = round(clamp((story_points_total - issue_cost_total) / story_points_total, 0, 1) * 100, 1) percent
```

Worked example: `round(clamp((15 - 15) / 15, 0, 1) * 100, 1)` = `round(0.0, 1)` = `0%`.

Edge cases (the rate is always computed via the formula, then adjusted by these rules):

- **No issues** — when `issue_cost_total` is `0` (no user review yet, or a fully clean review) the rate is `100%`.
- **Clamped at zero** — when `issue_cost_total > story_points_total` (weighted defect load exceeds the planned story points), the raw value goes negative; the rate is **clamped to `0%`** rather than recorded as a negative number. The rate never exceeds `100%`.
- **No points** — when `story_points_total` is `0` the rate is recorded as `n/a` (cannot divide by zero). This is only reachable when the story index has **zero** task entries; a story index that has tasks but no `_(points: …)_` tags falls back to the legacy task-count denominator (see below), so it still produces a number.
- **No points tags (back-compat fallback)** — when the story index has task entries but **none** carry a `_(points: …)_` tag (an older branch predating story points), `story_points_total` falls back to `story_plan_tasks` (the legacy task-count denominator) and `## Notes` records that points were unavailable.

## Counts breakdown

Per-source raw numbers and per-issue costs are retained so the metric can be refined later without re-deriving them.

- **Story-index source** — `story_points_total`: `15`, `story_plan_tasks`: `1`
  - counted from `devscene/story_plans/shared_domain_basics_run_issue_phases_columnof_story_plan.md` (the `N. [ ] **Task K** — … _(layer: …)_ _(points: <N>)_` entries under its `## Phase 2 Readiness — Ordered Fix List`, counting `[ ]` and `[x]` alike; section-scoped `awk` then `grep -cE '^[0-9]+\.\s*\[[ x]\]\s*\*\*Task'` → `1`).
  - per-task points (`_(points: <N>)_` tag on each entry), summed:
    - Task 1 (`[x]`, layer `shared`): `15`
    - **sum (`story_points_total`)**: `15`
  - `dispositioned_points`: `0` — no commit in `dev..HEAD` carries the `record disposition of ` record, so no task here was closed without a fix, and no unpointed unit was matched. (No local `dev` ref exists in this checkout; the range was read as `origin/dev..HEAD`.)
  - (Back-compat: the fallback did not fire — the one entry carries a `_(points: …)_` tag.)
- **User-review source** — `user_review_issues`: `3`, `issue_cost_total`: `15` (per user-review file, then summed)
  - The glob `devscene/user_reviews/shared_domain_basics_run_issue_phases_columnof_review*.md` matches one file; no match contained `_fix_plan`, so none was dropped (`shared_domain_basics_run_issue_phases_columnof_fix_plan.md` and the `_fix_plan/` directory do not match the `_review*` glob).
  - `devscene/user_reviews/shared_domain_basics_run_issue_phases_columnof_review.md`: `3` observations → cost `15`. Counted by **arm 3, an explicit per-observation marker** — the file's one `### <path>, line <N>` heading per inline review comment, `grep -cE '^### \`[^\`]+\`, line [0-9]+$' <file>` → `3`; arm 1 (`grep -cE '^#{2,4} +[0-9]+[.):]' <file>`) returned `0` and arm 2 (`grep -cE '^[0-9]+\.|^[-*][[:space:]]' <file>`) returned `0`. Each observation's assigned weight beside it:
    1. `src/shared/domain/run.ts`, line 12 — the phase enumeration should be an enum hosted under a `domain/enums/<feature>/` folder → **Minor** `5`
    2. `src/shared/domain/run.ts`, line 25 — the board-column enumeration should be an enum as well, expected to be used from outside → **Minor** `5`
    3. `src/shared/domain/run.ts`, line 45 — the `columnOf` logic belongs in a remapper class (or a TODO to move it there) → **Minor** `5`
  - **total**: `3` observations → `issue_cost_total` `15`
  - Each file's observation count is the count of whatever top-level enumeration that file uses, taken from the first of four arms to return non-zero and never summed across arms: (1) numbered `##`–`####` headings with required trailing punctuation, `grep -cE '^#{2,4} +[0-9]+[.):]'` — here `0`; (2) top-level numbered/bulleted list items, `grep -cE '^[0-9]+\.|^[-*][[:space:]]'` — here `0`; (3) an explicit per-observation marker the file itself uses, with the matching grep recorded beside the count — here `3`, so arm 3 is this file's count; (4) `1`, reserved for a file with no enumeration of any kind. Every observation the user wrote is counted and weighted, including any a later fix plan verifies as OK — the count measures what the user found, not what survived triage.
  - Each observation is weighted in story-point units: **Major** `15` (explicit `[major]` marker, or the observation describes a broken/incorrect user-facing flow, a missing/client-only authorization gate, data loss/corruption/unprotected data, or an absent whole ported behaviour — the deciding phrase is quoted beside the observation), **Trivial** `2` (explicit `[trivial]` marker), **Minor** `5` (the default for every observation without a Major/Trivial classification).

**Why all three here took the Minor default.** None of the three carries an explicit `[major]` or `[trivial]` marker, and none, read from the review text alone, describes a Major condition — no broken user-facing flow, no authorization gap, no data loss or unprotected data, no absent ported behaviour. All three are code-placement and structure requests (enum placement, a remapper home for `columnOf`), which the rubric's Minor default covers.

## Status

- status: `post-user-review` — `pre-user-review` means this file was written right after the branch (code) review with no user review yet (`issue_cost_total` `0` → `100%`); `post-user-review` means it was re-written after user-review fixes, with the issues from the `shared_domain_basics_run_issue_phases_columnof_review*.md` files counted and weighted.
- last_updated: `2026-12-03`

## Notes

This is a deliberately basic but points-weighted estimate of the agentic-workflow success rate. The headline rate is `(story_points_total - issue_cost_total) / story_points_total`: the denominator is the sum of the story-plan tasks' story-point complexity estimates (the scope the agent committed to, weighted by effort rather than raw task count), and the subtraction is the severity-weighted cost of user-review observations (defects found after the workflow finished, each costing Minor `5` by default, Major `15` on an explicit marker or a documented broken-flow / security / data-integrity / missing-behaviour classification — with the deciding phrase quoted in the breakdown — and Trivial `2` only on an explicit marker). The retained raw counts (`story_plan_tasks`, `user_review_issues`) and per-issue costs under `## Counts breakdown` let the metric be refined later (e.g., richer per-issue severity triage) without losing the raw data. A unit closed via the unit loop's dispositioned outcome keeps its points in the denominator, so the rate counts them as delivered; here `dispositioned_points` is `0` and no dispositioned unit was matched. On this single-task, 15-point story, three Minor observations exactly equal the denominator, so the rate lands at `0%` by the formula itself (not by clamping) — a small denominator makes the metric very sensitive to each observation.
