# Branch statistics: main_feat_hardened_window_and_app_protocol

## Summary

- `success_rate`: **`55.6%`** — headline metric.
- `story_points_total`: `135` — denominator (sum of every task's `_(points: <N>)_` story-point estimate in the story index's `## Phase 2 Readiness — Ordered Fix List`).
- `issue_cost_total`: `60` — subtraction (sum of each user-review observation's severity weight, in story-point units).
- `story_plan_tasks`: `10` — retained raw count of `## Phase 2 Readiness — Ordered Fix List` task entries.
- `user_review_issues`: `12` — retained raw count of observations across all `main_feat_hardened_window_and_app_protocol_review*.md` user-review files.

Formula:

```
success_rate = round(clamp((story_points_total - issue_cost_total) / story_points_total, 0, 1) * 100, 1) percent
```

Worked example: `round(clamp((135 - 60) / 135, 0, 1) * 100, 1)` = `round(55.5555…, 1)` = `55.6%`.

Edge cases (the rate is always computed via the formula, then adjusted by these rules):

- **No issues** — when `issue_cost_total` is `0` (no user review yet, or a fully clean review) the rate is `100%`.
- **Clamped at zero** — when `issue_cost_total > story_points_total` (weighted defect load exceeds the planned story points), the raw value goes negative; the rate is **clamped to `0%`** rather than recorded as a negative number. The rate never exceeds `100%`.
- **No points** — when `story_points_total` is `0` the rate is recorded as `n/a` (cannot divide by zero). This is only reachable when the story index has **zero** task entries; a story index that has tasks but no `_(points: …)_` tags falls back to the legacy task-count denominator (see below), so it still produces a number.
- **No points tags (back-compat fallback)** — when the story index has task entries but **none** carry a `_(points: …)_` tag (an older branch predating story points), `story_points_total` falls back to `story_plan_tasks` (the legacy task-count denominator) and `## Notes` records that points were unavailable.

## Counts breakdown

Per-source raw numbers and per-issue costs are retained so the metric can be refined later without re-deriving them.

- **Story-index source** — `story_points_total`: `135`, `story_plan_tasks`: `10`
  - counted from `devscene/story_plans/main_feat_hardened_window_and_app_protocol_story_plan.md` (the `N. [x] **Task K** — … _(layer: …)_ _(points: <N>)_` entries under its `## Phase 2 Readiness — Ordered Fix List`, counting `[ ]` and `[x]` alike; all ten are `[x]`).
  - `story_plan_tasks` per `awk '/## Phase 2 Readiness — Ordered Fix List/{f=1;next} /^## /{f=0} f' <story_index> | grep -cE '^[0-9]+\.\s*\[[ x]\]\s*\*\*Task'` → `10` (entries 1–10 at lines 50–59; the section is the file's last, and no `**Task K**` entry line exists outside it).
  - per-task points (`_(points: <N>)_` tag on each entry), summed:
    - Task 1: `15`
    - Task 2: `20`
    - Task 3: `15`
    - Task 4: `10`
    - Task 5: `10`
    - Task 6: `15`
    - Task 7: `5`
    - Task 8: `20`
    - Task 9: `15`
    - Task 10: `10`
    - **sum (`story_points_total`)**: `135`
  - `dispositioned_points`: `0` — no commit message in `dev..HEAD` carries the `record disposition of ` record, so no unit here was closed without a fix. (`dev` has no local ref in this checkout; the range was read as `origin/dev..HEAD`, and a case-insensitive `--grep='record disposition of '` over it matched nothing.)
  - Back-compat fallback did not fire: every entry carries a `_(points: …)_` tag.
- **User-review source** — `user_review_issues`: `12`, `issue_cost_total`: `60` (per user-review file, then summed)
  - glob `devscene/user_reviews/main_feat_hardened_window_and_app_protocol_review*.md`, minus any `_fix_plan` match → two files.
  - `main_feat_hardened_window_and_app_protocol_review.md`: `8` observations → cost `40`. Counted by **arm 2, top-level list items** — `grep -cE '^[0-9]+\.|^[-*][[:space:]]' <file>` → `8`, arm 1 (`grep -cE '^#{2,4} +[0-9]+[.):]' <file>`) having returned `0`. Arm 2 matches the two numbered items (lines 1, 17) and the six un-indented `- ` bullets (lines 6, 7, 10, 11, 12, 13) under item 1. Each observation's assigned weight beside it:
    1. (line 1) the `e2e-electron` check fails on PR #40 — one test, "the session policy denies window-open, navigation and permissions" → **Minor** `5` (a failing spec; the review itself reads it as likely a test defect, "If that is right, the test is wrong and the hardening is not", so no broken user-facing flow is described)
    2. (line 6) reading that `will-navigate` blocks the navigation and Playwright waits on a pending navigation → **Minor** `5`
    3. (line 7) the opposite not yet ruled out — check the `isReload` comparison in `hardening.ts` → **Minor** `5`
    4. (line 10) lead: assert the denial from the main process via `app.evaluate` → **Minor** `5`
    5. (line 11) lead: trigger the navigation in a way Playwright does not track → **Minor** `5`
    6. (line 12) lead: split navigation and permission assertions into separate tests → **Minor** `5`
    7. (line 13) lead: if navigation is not blocked, fix `hardening.ts` rather than the spec → **Minor** `5`
    8. (line 17) move `originOf` out of `src/main/window/` so `ipc/` can import it → **Minor** `5`
  - `main_feat_hardened_window_and_app_protocol_review_2.md`: `4` observations → cost `20`. Counted by **arm 2, top-level list items** — `grep -cE '^[0-9]+\.|^[-*][[:space:]]' <file>` → `4`, arm 1 (`grep -cE '^#{2,4} +[0-9]+[.):]' <file>`) having returned `0`. Arm 2 matches the one numbered item (line 1) and the three un-indented `- ` bullets (lines 22, 23, 24) under it. Each observation's assigned weight beside it:
    1. (line 1) the `e2e-electron` check still fails on PR #40, now in the rewritten navigation test (timeout waiting on `will-navigate`) → **Minor** `5` (a failing spec; the review states "The hardening is correct: the navigation is blocked", so no broken user-facing flow or security gap is described)
    2. (line 22) correct the comment above the listener to name `will-frame-navigate` → **Minor** `5`
    3. (line 23) optionally assert `details.isMainFrame` is `true` → **Minor** `5`
    4. (line 24) do not change `hardening.ts` or the window-open/permissions test → **Minor** `5`
  - **total**: `12` observations → `issue_cost_total` `60`
  - Each file's observation count is the count of whatever top-level enumeration that file uses, taken from the first of four arms to return non-zero and never summed across arms: (1) numbered `##`–`####` headings with required trailing punctuation, `grep -cE '^#{2,4} +[0-9]+[.):]'` — here `0` in both files; (2) top-level numbered/bulleted list items, `grep -cE '^[0-9]+\.|^[-*][[:space:]]'` — here `8` and `4`, so arm 2 is each file's count; (3) an explicit per-observation marker the file itself uses, with the matching grep recorded beside the count; (4) `1`, reserved for a file with no enumeration of any kind. Every observation the user wrote is counted and weighted, including any a later fix plan verifies as OK — the count measures what the user found, not what survived triage.
  - Each observation is weighted in story-point units: **Major** `15` (explicit `[major]` marker, or the observation describes a broken/incorrect user-facing flow, a missing/client-only authorization gate, data loss/corruption/unprotected data, or an absent whole ported behaviour — the deciding phrase is quoted beside the observation), **Trivial** `2` (explicit `[trivial]` marker), **Minor** `5` (the default for every observation without a Major/Trivial classification).

**Why all twelve took the Minor default.** None carries an explicit `[major]` or `[trivial]` marker. Read from the review text alone, none describes a Major condition: the two numbered failure reports are failing Playwright specs that the reviewer attributes to the test, not a user-facing flow seen broken (round 2 confirms the hardening blocks the navigation); the bullets are hypotheses, fix leads and scope instructions; and round 1's item 2 is a module-placement refactor.

## Status

- status: `post-user-review` — `pre-user-review` means this file was written right after the branch (code) review with no user review yet (`issue_cost_total` `0` → `100%`); `post-user-review` means it was re-written after user-review fixes, with the issues from the `main_feat_hardened_window_and_app_protocol_review*.md` files counted and weighted.
- last_updated: `2026-12-10`

## Notes

This is a deliberately basic but points-weighted estimate of the agentic-workflow success rate. The headline rate is `(story_points_total - issue_cost_total) / story_points_total`: the denominator is the sum of the story-plan tasks' story-point complexity estimates (the scope the agent committed to, weighted by effort rather than raw task count), and the subtraction is the severity-weighted cost of user-review observations (defects found after the workflow finished, each costing Minor `5` by default, Major `15` on an explicit marker or a documented broken-flow / security / data-integrity / missing-behaviour classification — with the deciding phrase quoted in the breakdown — and Trivial `2` only on an explicit marker). The retained raw counts (`story_plan_tasks`, `user_review_issues`) and per-issue costs under `## Counts breakdown` let the metric be refined later (e.g., richer per-issue severity triage) without losing the raw data. A unit closed via the unit loop's dispositioned outcome keeps its points in the denominator, so the rate counts them as delivered; no unit on this branch was dispositioned.

The two review files hold three numbered requests between them, but arm 2 counts every un-indented list item, so the nine top-level `- ` bullets of hypotheses, leads and instructions under those requests count as observations too. That raises `user_review_issues` from 3 to 12 and `issue_cost_total` from 15 to 60 (a 88.9% rate on the numbered requests alone). The count follows the fixed arm rule, and the per-line breakdown above lets it be re-derived either way.
