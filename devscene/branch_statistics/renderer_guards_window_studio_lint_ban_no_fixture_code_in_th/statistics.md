# Branch statistics: renderer_guards_window_studio_lint_ban_no_fixture_code_in_th

## Summary

- `success_rate`: **`100%`**, the headline metric.
- `story_points_total`: `33`, the denominator: the sum of every task's `_(points: <N>)_` story-point estimate in the story index's `## Phase 2 Readiness — Ordered Fix List`.
- `issue_cost_total`: `0`, the subtraction: the sum of each user-review observation's severity weight, in story-point units. No user review exists yet.
- `story_plan_tasks`: `3`, the retained raw count of `## Phase 2 Readiness — Ordered Fix List` task entries.
- `user_review_issues`: `0`, the retained raw count of observations across all `<branch>_review*.md` user-review files. No user review exists yet.

Formula:

```
success_rate = round(clamp((story_points_total - issue_cost_total) / story_points_total, 0, 1) * 100, 1) percent
```

Worked example: `round(clamp((33 - 0) / 33, 0, 1) * 100, 1)` = `round(100.0, 1)` = `100%`. The "no issues" edge case also applies.

Edge cases (the rate is always computed via the formula, then adjusted by these rules):

- **No issues**: when `issue_cost_total` is `0` (no user review yet, or a fully clean review), the rate is `100%`.
- **Clamped at zero**: when `issue_cost_total > story_points_total` (the weighted defect load exceeds the planned story points), the raw value goes negative. The rate is **clamped to `0%`** rather than recorded as a negative number. The rate never exceeds `100%`.
- **No points**: when `story_points_total` is `0`, the rate is recorded as `n/a` (cannot divide by zero). This only happens when the story index has **zero** task entries. A story index that has tasks but no `_(points: …)_` tags falls back to the legacy task-count denominator (see below), so it still produces a number.
- **No points tags (back-compat fallback)**: when the story index has task entries but **none** carry a `_(points: …)_` tag, `story_points_total` falls back to `story_plan_tasks` (the legacy task-count denominator), and `## Notes` records that points were unavailable.

## Counts breakdown

Per-source raw numbers and per-issue costs are kept so the metric can be refined later without re-deriving them.

- **Story-index source**: `story_points_total`: `33`, `story_plan_tasks`: `3`
  - counted from `devscene/story_plans/renderer_guards_window_studio_lint_ban_no_fixture_code_in_th_story_plan.md`. These are the `N. [x] **Task K** — … _(layer: …)_ _(points: <N>)_` entries under its `## Phase 2 Readiness — Ordered Fix List`, counting `[ ]` and `[x]` alike. All three are `[x]`.
  - per-task points (the `_(points: <N>)_` tag on each entry), summed:
    - Task 1: `8`
    - Task 2: `10`
    - Task 3: `15`
    - **sum (`story_points_total`)**: `33`
  - `dispositioned_points`: `0`. One commit in `dev..HEAD` carries the `record disposition of ` record: `8191611` (`fix: Record disposition of Finding 1 — …`), unit token `Finding 1`. That is a code-review fix-round unit, not a `**Task K**` entry of this story index, so it is unpointed and is summed nowhere. No story-index task was closed without a fix. The range was read as `origin/dev..HEAD` because this checkout has no local `dev` ref.
  - The back-compat fallback did not fire: every entry carries a `_(points: …)_` tag.
- **User-review source**: `user_review_issues`: `0`, `issue_cost_total`: `0`
  - No `devscene/user_reviews/renderer_guards_window_studio_lint_ban_no_fixture_code_in_th_review*.md` file exists. This is the first write, before any user review, so no file was counted or weighted.
  - **total**: `0` observations, so `issue_cost_total` is `0`
  - Each file's observation count is the count of whatever top-level enumeration that file uses. It comes from the first of four arms to return non-zero, and the arms are never summed: (1) numbered `##`–`####` headings with required trailing punctuation, `grep -cE '^#{2,4} +[0-9]+[.):]'`; (2) top-level numbered or bulleted list items, `grep -cE '^[0-9]+\.|^[-*][[:space:]]'`; (3) an explicit per-observation marker the file itself uses, with the matching grep recorded beside the count; (4) `1`, reserved for a file with no enumeration of any kind.
  - Each observation is weighted in story-point units. **Major** is `15`: an explicit `[major]` marker, or the observation describes a broken or incorrect user-facing flow, a missing or client-only authorization gate, data loss, corruption or unprotected data, or a whole ported behaviour that is absent. The deciding phrase is quoted beside the observation. **Trivial** is `2`, on an explicit `[trivial]` marker. **Minor** is `5`, the default for every observation without a Major or Trivial classification.

## Status

- status: `pre-user-review`. This file was written right after the branch (code) review, with no user review yet (`issue_cost_total` is `0`, so the rate is `100%`). `post-user-review` means it was re-written after user-review fixes, with the issues from the `<branch>_review*.md` files counted and weighted.
- last_updated: `2026-12-04`

## Notes

This is a deliberately basic but points-weighted estimate of the agentic-workflow success rate. The headline rate is `(story_points_total - issue_cost_total) / story_points_total`. The denominator is the sum of the story-plan tasks' story-point complexity estimates: the scope the agent committed to, weighted by effort rather than raw task count. The subtraction is the severity-weighted cost of user-review observations, meaning defects found after the workflow finished. Each costs Minor `5` by default. An observation costs Major `15` on an explicit marker or a documented broken-flow, security, data-integrity or missing-behaviour classification, with the deciding phrase quoted in the breakdown. It costs Trivial `2` only on an explicit marker. The retained raw counts (`story_plan_tasks`, `user_review_issues`) and per-issue costs under `## Counts breakdown` let the metric be refined later (for example, with richer per-issue severity triage) without losing the raw data. A unit closed via the unit loop's dispositioned outcome keeps its points in the denominator, so the rate counts it as delivered. On this branch, `0` story points were closed without a fix (`Finding 1`, an unpointed code-review unit at `8191611`). The rate counts them as delivered.
