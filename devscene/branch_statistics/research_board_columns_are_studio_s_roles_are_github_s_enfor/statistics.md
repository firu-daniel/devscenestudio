# Branch statistics: research_board_columns_are_studio_s_roles_are_github_s_enfor

## Summary

- `success_rate`: **`100%`** — headline metric.
- `story_points_total`: `20` — denominator (sum of every task's `_(points: <N>)_` story-point estimate in the story index's `## Phase 2 Readiness — Ordered Fix List`).
- `issue_cost_total`: `0` — subtraction (sum of each user-review observation's severity weight, in story-point units).
- `story_plan_tasks`: `2` — retained raw count of `## Phase 2 Readiness — Ordered Fix List` task entries.
- `user_review_issues`: `0` — retained raw count of observations across all `<branch>_review*.md` user-review files.

Formula:

```
success_rate = round(clamp((story_points_total - issue_cost_total) / story_points_total, 0, 1) * 100, 1) percent
```

Worked example: `round(clamp((20 - 0) / 20, 0, 1) * 100, 1)` = `round(100.0, 1)` = `100%`.

Edge cases (the rate is always computed via the formula, then adjusted by these rules):

- **No issues** — when `issue_cost_total` is `0` (no user review yet, or a fully clean review) the rate is `100%`.
- **Clamped at zero** — when `issue_cost_total > story_points_total` (weighted defect load exceeds the planned story points), the raw value goes negative; the rate is **clamped to `0%`** rather than recorded as a negative number. The rate never exceeds `100%`.
- **No points** — when `story_points_total` is `0` the rate is recorded as `n/a` (cannot divide by zero). This is only reachable when the story index has **zero** task entries; a story index that has tasks but no `_(points: …)_` tags falls back to the legacy task-count denominator (see below), so it still produces a number.
- **No points tags (back-compat fallback)** — when the story index has task entries but **none** carry a `_(points: …)_` tag (an older branch predating story points), `story_points_total` falls back to `story_plan_tasks` (the legacy task-count denominator) and `## Notes` records that points were unavailable.

## Counts breakdown

Per-source raw numbers and per-issue costs are retained so the metric can be refined later without re-deriving them.

- **Story-index source** — `story_points_total`: `20`, `story_plan_tasks`: `2`
  - counted from `devscene/story_plans/research_board_columns_are_studio_s_roles_are_github_s_enfor_story_plan.md` (the `N. [ ] **Task K** — … _(layer: …)_ _(points: <N>)_` entries under its `## Phase 2 Readiness — Ordered Fix List`, counting `[ ]` and `[x]` alike; both entries are `[x]`).
  - per-task points (`_(points: <N>)_` tag on each entry), summed:
    - Task 1: `15`
    - Task 2: `5`
    - **sum (`story_points_total`)**: `20`
  - `story_plan_tasks`: `2`. The task-count grep was section-scoped to the readiness section: `awk '/## Phase 2 Readiness — Ordered Fix List/{f=1;next} /^## /{f=0} f' <story_index> | grep -cE '^[0-9]+\.\s*\[[ x]\]\s*\*\*Task'` returned `2`. The section-scoped points extraction returned `20`, so the back-compat fallback did not fire.
  - `dispositioned_points`: `0`. No commit in `dev..HEAD` carries the `record disposition of ` record (`git log --format='%h %s%n%b'` over the range, 18 commits, none matching), so no task here was closed without a fix. No local `dev` ref exists in this checkout, so the range was evaluated as `origin/dev..HEAD`.
- **User-review source** — `user_review_issues`: `0`, `issue_cost_total`: `0`
  - The glob `devscene/user_reviews/research_board_columns_are_studio_s_roles_are_github_s_enfor_review*.md` matches no file. This is the pre-user-review write, so no file was counted and no observation was weighted.
  - **total**: `0` observations → `issue_cost_total` `0`
  - Each file's observation count comes from the first of four arms that returns non-zero. The arms are never summed. (1) Numbered `##`–`####` headings with required trailing punctuation: `grep -cE '^#{2,4} +[0-9]+[.):]'`. (2) Top-level numbered or bulleted list items: `grep -cE '^[0-9]+\.|^[-*][[:space:]]'`. (3) An explicit per-observation marker the file itself uses, with the matching grep recorded beside the count. (4) `1`, used only for a file with no enumeration of any kind. No file exists yet, so no arm was applied.
  - Each observation is weighted in story-point units. **Major** `15`: an explicit `[major]` marker, or the observation describes a broken or incorrect user-facing flow, a missing or client-only authorization gate, data loss, corruption or unprotected data, or a whole ported behaviour that is absent. The deciding phrase is quoted beside the observation. **Trivial** `2`: an explicit `[trivial]` marker. **Minor** `5`: the default for every observation without a Major or Trivial classification.

## Status

- status: `pre-user-review` — `pre-user-review` means this file was written right after the branch (code) review with no user review yet (`issue_cost_total` `0` → `100%`); `post-user-review` means it was re-written after user-review fixes, with the issues from the `<branch>_review*.md` files counted and weighted.
- last_updated: `2026-12-04`

## Notes

This is a deliberately basic, points-weighted estimate of the agentic workflow's success rate. The headline rate is `(story_points_total - issue_cost_total) / story_points_total`.

- **Denominator:** the sum of the story-plan tasks' story-point estimates. This is the scope the agent committed to, weighted by effort rather than by raw task count.
- **Subtraction:** the severity-weighted cost of user-review observations, which are defects found after the workflow finished. Each costs Minor `5` by default. Major `15` applies on an explicit marker or a documented broken-flow, security, data-integrity or missing-behaviour classification, with the deciding phrase quoted in the breakdown. Trivial `2` applies only on an explicit marker.

The retained raw counts (`story_plan_tasks`, `user_review_issues`) and the per-issue costs under `## Counts breakdown` let the metric be refined later without losing the raw data.

A unit closed via the unit loop's dispositioned outcome keeps its points in the denominator. On this branch the dispositioned-unit match set is empty, so no story points were closed without a fix.
