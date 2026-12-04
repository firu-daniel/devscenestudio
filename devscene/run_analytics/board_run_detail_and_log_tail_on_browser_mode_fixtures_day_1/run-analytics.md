# Run analytics — board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1

## Whole run

| Measure | Value |
|---|---|
| Sessions | 1 (0 incomplete) |
| Span | 1h18m |
| Wall | 1h18m |
| Active | 1h13m |
| Host-suspended | 0.0s |
| Idle | 4m 58s |
| Cost | $41.92 |
| Input tokens (uncached) | 1754 |
| Total input tokens (incl. cache) | 79648793 |
| Output tokens | 516302 |
| Thinking tokens (main thread) | 2596 |
| Cache read tokens | 76599960 |
| Cache write tokens | 3047079 |
| Cache write tokens, main thread (5m / 1h) | 0 / 343639 |
| Cache hit ratio | 0.9617 |
| Requests | 817 |
| Request latency p50 / p90 / p99 / max | 1.9s / 7.4s / 27.4s / 2m 52s |
| Requests over the idle threshold | 2 |
| API retries | 0 |
| Permission denials | 43 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:task-plan-writer — Write the task plan — 10m 32s (session 1) |
| Rate-limit peak | seven_day 0.45 |

## Network refusals

1 of 1 sessions scanned.

No refused network call.

## Possible network attempts in gate logs (best effort)

Lines in finished Run gates logs that carry a proxy refusal string or a plain connect error (`ECONNREFUSED`, `ENETUNREACH`, `EHOSTUNREACH`, `EAI_AGAIN`). They are listed as possible attempts, not refusals. What this list cannot show:

- a test that catches the error and passes leaves no trace;
- a plain connect error cannot be told apart from a host that is unreachable for another reason;
- on macOS, Seatbelt's own violation records go to the system log, not to the test output;
- a test whose name or output quotes one of these strings is listed too.

No possible network attempt in 1 round logs.

## Session 1 — 2026-12-04T20:42:29.394Z → 2026-12-04T22:00:55.428Z

Session id: `47cf17c2-c667-4077-b4e8-51c98dfe79f6`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 1h18m | 1h18m | 1h12m | 0.0s | 4m 58s | 1h13m | none |

### Idle gaps (over 120 s)

| Start | Length | Context | Class |
|---|---|---|---|
| 2026-12-04T20:44:30.062Z | 2m 06s | devscene:task-plan-writer | in_flight_request |
| 2026-12-04T20:46:52.392Z | 2m 52s | devscene:task-plan-writer | in_flight_request |

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 817 | 1.9s | 7.4s | 27.4s | 2m 52s | 2 |
| devscene:architecture-reviewer | 54 | 2.2s | 14.6s | 36.6s | 36.6s | 0 |
| devscene:branch-reviewer | 29 | 2.8s | 16.7s | 27.4s | 27.4s | 0 |
| devscene:committer | 140 | 1.6s | 4.5s | 6.2s | 6.9s | 0 |
| devscene:layer-implementer | 275 | 2.4s | 9.5s | 33.4s | 41.8s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.4s | 1.4s | 1.4s | 1.4s | 0 |
| devscene:review-plan-reviewer | 24 | 2.0s | 4.7s | 5.8s | 5.8s | 0 |
| devscene:skeptic-reviewer | 20 | 2.3s | 9.8s | 16.0s | 16.0s | 0 |
| devscene:statistics-plan-writer | 7 | 1.9s | 17.3s | 17.3s | 17.3s | 0 |
| devscene:task-plan-reviewer | 34 | 2.2s | 15.6s | 27.6s | 27.6s | 0 |
| devscene:task-plan-writer | 42 | 2.3s | 17.2s | 2m 52s | 2m 52s | 2 |
| orchestrator | 191 | 1.0s | 2.0s | 7.7s | 10.4s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 59 | 1h09m | 10m 32s |
| Bash | devscene:architecture-reviewer | 36 | 6.3s | 0.2s |
| Bash | devscene:branch-reviewer | 20 | 3.2s | 0.2s |
| Bash | devscene:committer | 240 | 1m 09s | 2.5s |
| Bash | devscene:layer-implementer | 213 | 3m 40s | 12.3s |
| Bash | devscene:review-plan-reviewer | 22 | 3.5s | 0.2s |
| Bash | devscene:skeptic-reviewer | 20 | 3.5s | 0.2s |
| Bash | devscene:statistics-plan-writer | 10 | 1.6s | 0.1s |
| Bash | devscene:task-plan-reviewer | 16 | 2.6s | 0.2s |
| Bash | devscene:task-plan-writer | 20 | 3.4s | 0.2s |
| Bash | orchestrator | 187 | 1m 11s | 18.7s |
| Edit | devscene:committer | 19 | 0.6s | 0.0s |
| Edit | devscene:layer-implementer | 86 | 4.5s | 0.3s |
| Edit | devscene:task-plan-writer | 20 | 1.4s | 0.4s |
| Edit | orchestrator | 10 | 0.3s | 0.0s |
| Read | devscene:architecture-reviewer | 93 | 1.4s | 0.1s |
| Read | devscene:branch-reviewer | 18 | 0.2s | 0.0s |
| Read | devscene:committer | 13 | 0.1s | 0.0s |
| Read | devscene:layer-implementer | 83 | 1.0s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 39 | 0.5s | 0.0s |
| Read | devscene:skeptic-reviewer | 2 | 0.1s | 0.1s |
| Read | devscene:statistics-plan-writer | 2 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 73 | 1.0s | 0.0s |
| Read | devscene:task-plan-writer | 54 | 0.8s | 0.1s |
| Read | orchestrator | 17 | 1.0s | 0.1s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:architecture-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 5 | 0.1s | 0.0s |
| Write | devscene:layer-implementer | 47 | 1.4s | 0.0s |
| Write | devscene:review-plan-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:skeptic-reviewer | 2 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-writer | 17 | 0.5s | 0.0s |
| Write | orchestrator | 3 | 0.1s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-04T21:58:40.673Z | 18.7s | 4 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:51:46.328Z | 12.3s | 495 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:57:32.401Z | 12.0s | 204 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:42:03.214Z | 12.0s | 482 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:53:04.671Z | 12.0s | 495 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:50:30.124Z | 11.7s | 452 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:14:15.937Z | 5.1s | 1384 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:38:21.546Z | 4.0s | 914 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:30:18.339Z | 3.8s | 1384 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T21:12:00.239Z | 3.7s | 2515 | true | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:architecture-reviewer | git rev-parse --show-toplevel | 4 | 0.6s |
| devscene:committer | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/code_reviews/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_code | 4 | 0.8s |
| devscene:committer | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/story_plans/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_story | 16 | 3.8s |
| devscene:committer | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 22 | 33.4s |
| devscene:committer | git branch --show-current | 22 | 3.4s |
| devscene:committer | git log -1 --oneline | 18 | 2.8s |
| devscene:committer | git log -1 --stat --oneline | 4 | 0.6s |
| devscene:committer | git rev-parse --show-toplevel | 22 | 3.4s |
| devscene:committer | git show --stat --format= HEAD | 3 | 0.4s |
| devscene:committer | git status --short | 44 | 7.1s |
| devscene:committer | grep -n -E '"(stateDir\|scriptsDir)"' <repo_root>/devscene.config.json | 5 | 0.8s |
| devscene:committer | grep -n -i -A40 "commit" <repo_root>/.claude/context/conventions.md | 4 | 0.6s |
| devscene:committer | grep -n -i -A40 '^## .*commit' <repo_root>/.claude/context/conventions.md | 5 | 0.7s |
| devscene:committer | printenv DEVSCENE_MAIN_REPO | 22 | 3.4s |
| devscene:layer-implementer | bash devscene-scripts/typecheck.sh | 10 | 50.8s |
| devscene:layer-implementer | bash devscene-scripts/typecheck.sh 2>&1 \| tail -20 | 5 | 16.8s |
| devscene:layer-implementer | bash devscene-scripts/typecheck.sh 2>&1 \| tail -30 | 5 | 35.2s |
| devscene:layer-implementer | git rev-parse --show-toplevel | 20 | 3.1s |
| devscene:review-plan-reviewer | git rev-parse --show-toplevel | 3 | 0.4s |
| devscene:statistics-plan-writer | awk '/## Phase 2 Readiness — Ordered Fix List/{f=1;next} /^## /{f=0} f' <repo_root>/devscene/story_plans/board_run_detail_and_log_tail_on_browser_mode_fixtures_ | 3 | 0.5s |
| devscene:task-plan-writer | git rev-parse --show-toplevel | 3 | 0.5s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> "devscene/flow_progress/board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1_pr | 11 | 2.8s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 14 | 20.4s |
| orchestrator | bash devscene-scripts/flow-walker.sh next --flow task_plan_writing --branch board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1 --outcome PASS | 3 | 1.0s |
| orchestrator | bash devscene-scripts/flow-walker.sh next --flow task_plan_writing --branch board_run_detail_and_log_tail_on_browser_mode_fixtures_day_1 --outcome returned | 3 | 0.9s |
| orchestrator | ls devscene/STOP devscene/PAUSE | 58 | 9.1s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt | 3.6s | 1 | 281 | 4 | 28155 | 10121 | 18030 | 0.0008 |
| devscene:task-plan-writer | Write the task plan | 10m 32s | 28 | 75073 | 58 | 3739758 | 3542218 | 197482 | 0.1345 |
| devscene:architecture-reviewer | Architecture review of plan | 1m 52s | 13 | 12919 | 28 | 1434806 | 1293005 | 141773 | 0.0239 |
| devscene:task-plan-writer | Revise task plan (arch findings) | 30.3s | 6 | 3704 | 14 | 199336 | 179252 | 20070 | 0.0064 |
| devscene:architecture-reviewer | Architecture review of plan | 1m 02s | 11 | 7341 | 24 | 888568 | 793004 | 95540 | 0.0132 |
| devscene:task-plan-reviewer | Structural plan review | 1m 48s | 18 | 12804 | 38 | 1528392 | 1409995 | 118359 | 0.023 |
| devscene:task-plan-writer | Revise task plan (plan review) | 55.6s | 8 | 7211 | 18 | 325916 | 293490 | 32408 | 0.0118 |
| devscene:architecture-reviewer | Architecture review of plan | 1m 22s | 15 | 9464 | 32 | 1243430 | 1142266 | 101132 | 0.0175 |
| devscene:task-plan-reviewer | Structural plan review | 2m 06s | 16 | 14636 | 34 | 1362005 | 1245488 | 116483 | 0.0269 |
| devscene:layer-implementer | Implement Task 1 (shared) | 53.5s | 7 | 6292 | 16 | 315525 | 264129 | 51380 | 0.0114 |
| devscene:committer | Commit Task 1 | 23.4s | 6 | 2345 | 14 | 198663 | 166804 | 31845 | 0.005 |
| devscene:layer-implementer | Implement Task 2 (shared) | 1m 20s | 10 | 9656 | 22 | 441436 | 405229 | 36185 | 0.0172 |
| devscene:committer | Commit Task 2 | 26.1s | 6 | 2735 | 14 | 174946 | 160530 | 14402 | 0.0056 |
| devscene:layer-implementer | Implement Task 3 (shared) | 1m 52s | 18 | 12610 | 38 | 756770 | 720488 | 36244 | 0.0238 |
| devscene:committer | Commit Task 3 | 25.8s | 7 | 2857 | 16 | 201754 | 186787 | 14951 | 0.0055 |
| devscene:layer-implementer | Implement Task 4 (renderer) | 1m 19s | 13 | 9544 | 28 | 591390 | 553106 | 38256 | 0.0169 |
| devscene:committer | Commit Task 4 | 29.2s | 9 | 3061 | 20 | 266505 | 250039 | 16446 | 0.0062 |
| devscene:layer-implementer | Implement Task 5 (renderer) | 1m 37s | 13 | 11917 | 28 | 703829 | 655287 | 48514 | 0.0206 |
| devscene:committer | Commit Task 5 | 25.4s | 5 | 2763 | 12 | 146908 | 132994 | 13902 | 0.0054 |
| devscene:layer-implementer | Implement Task 6 (renderer) | 1m 50s | 13 | 13277 | 28 | 694808 | 648617 | 46163 | 0.0236 |
| devscene:committer | Commit Task 6 | 24.4s | 7 | 2450 | 16 | 209954 | 193652 | 16286 | 0.0052 |
| devscene:layer-implementer | Implement Task 7 (renderer) | 1m 31s | 17 | 9797 | 36 | 702469 | 668272 | 34161 | 0.0194 |
| devscene:committer | Commit Task 7 | 24.6s | 5 | 2663 | 12 | 149001 | 134521 | 14468 | 0.0052 |
| devscene:layer-implementer | Implement Task 8 (renderer) | 2m 05s | 18 | 14224 | 38 | 1143367 | 1084156 | 59173 | 0.0266 |
| devscene:committer | Commit Task 8 | 25.7s | 5 | 2846 | 12 | 146692 | 133055 | 13625 | 0.0055 |
| devscene:layer-implementer | Implement Task 9 (renderer) | 1m 59s | 18 | 12986 | 38 | 884911 | 840324 | 44549 | 0.0255 |
| devscene:committer | Commit Task 9 | 25.3s | 6 | 2698 | 14 | 175480 | 160792 | 14674 | 0.0054 |
| devscene:layer-implementer | Implement Task 10 (renderer) | 2m 13s | 18 | 14550 | 38 | 1199946 | 1134150 | 65758 | 0.0283 |
| devscene:committer | Commit Task 10 | 25.7s | 7 | 2683 | 16 | 227268 | 208194 | 19058 | 0.0055 |
| devscene:layer-implementer | Implement Task 11 (renderer) | 2m 54s | 19 | 20024 | 40 | 1268563 | 1200374 | 68149 | 0.037 |
| devscene:committer | Commit Task 11 | 28.8s | 7 | 3012 | 16 | 207050 | 191073 | 15961 | 0.0061 |
| devscene:layer-implementer | Implement Task 12 (renderer) | 3m 27s | 19 | 23450 | 40 | 1281922 | 1213200 | 68682 | 0.0441 |
| devscene:committer | Commit Task 12 | 27.4s | 7 | 2834 | 16 | 206964 | 190955 | 15993 | 0.0058 |
| devscene:layer-implementer | Implement Task 13 (renderer) | 1m 22s | 15 | 8922 | 32 | 655256 | 619974 | 35250 | 0.0176 |
| devscene:committer | Commit Task 13 | 26.2s | 6 | 2864 | 14 | 177015 | 162501 | 14500 | 0.0056 |
| devscene:layer-implementer | Implement Task 14 (renderer) | 1m 50s | 21 | 12132 | 44 | 1141797 | 1091972 | 49781 | 0.0235 |
| devscene:committer | Commit Task 14 | 26.7s | 7 | 2876 | 16 | 197034 | 182836 | 14182 | 0.0057 |
| devscene:layer-implementer | Implement Task 15 (renderer) | 1m 09s | 15 | 7551 | 32 | 820156 | 770652 | 49472 | 0.0148 |
| devscene:committer | Commit Task 15 | 31.4s | 8 | 3361 | 18 | 224240 | 209623 | 14599 | 0.0067 |
| devscene:layer-implementer | Implement Task 16 (general) | 48.8s | 8 | 4028 | 18 | 319860 | 292154 | 27688 | 0.0104 |
| devscene:committer | Commit Task 16 | 24.6s | 7 | 2504 | 16 | 227343 | 208469 | 18858 | 0.0052 |
| devscene:architecture-reviewer | Branch architecture review | 1m 15s | 15 | 7874 | 32 | 1558161 | 1426183 | 131946 | 0.0161 |
| devscene:branch-reviewer | End-of-branch code review | 3m 20s | 25 | 21347 | 52 | 2460977 | 2327992 | 132933 | 0.0425 |
| devscene:review-plan-reviewer | Meta-review code review | 37.2s | 9 | 4092 | 20 | 443319 | 379124 | 64175 | 0.0079 |
| devscene:branch-reviewer | Adjust code review per meta | 13.7s | 4 | 1577 | 10 | 127580 | 115088 | 12482 | 0.0029 |
| devscene:review-plan-reviewer | Meta-review code review | 30.5s | 7 | 3307 | 16 | 334966 | 275685 | 59265 | 0.0065 |
| devscene:committer | Commit code review file | 16.0s | 5 | 1425 | 12 | 144330 | 118659 | 25659 | 0.0034 |
| devscene:layer-implementer | Fix code-review Finding 2 | 41.4s | 9 | 3193 | 20 | 334231 | 294463 | 39748 | 0.0088 |
| devscene:committer | Commit code-review Finding 2 | 21.6s | 6 | 2126 | 14 | 198980 | 179991 | 18975 | 0.0046 |
| devscene:layer-implementer | Fix code-review Finding 3 | 41.8s | 9 | 3172 | 20 | 340327 | 310901 | 29406 | 0.0089 |
| devscene:committer | Commit code-review Finding 3 | 22.8s | 6 | 2133 | 14 | 200733 | 181134 | 19585 | 0.0049 |
| devscene:layer-implementer | Fix code-review Finding 1 | 43.3s | 8 | 3186 | 18 | 429279 | 381954 | 47307 | 0.0092 |
| devscene:committer | Commit code-review Finding 1 | 26.8s | 6 | 2613 | 14 | 170327 | 156789 | 13524 | 0.0057 |
| devscene:skeptic-reviewer | Adversarial skeptic review | 1m 55s | 20 | 11933 | 42 | 1482766 | 1379930 | 102794 | 0.0245 |
| devscene:review-plan-reviewer | Meta-review skeptic review | 31.2s | 8 | 3262 | 18 | 419003 | 353660 | 65325 | 0.0066 |
| devscene:committer | Commit skeptic review file | 18.3s | 5 | 1857 | 12 | 145180 | 132002 | 13166 | 0.0039 |
| devscene:layer-implementer | Fix skeptic Finding 1 | 31.8s | 7 | 1967 | 16 | 239023 | 220817 | 18190 | 0.0068 |
| devscene:committer | Commit skeptic Finding 1 | 25.3s | 7 | 2529 | 16 | 192506 | 179383 | 13107 | 0.0054 |
| devscene:statistics-plan-writer | Write branch statistics | 36.9s | 7 | 4789 | 16 | 232825 | 201388 | 31421 | 0.0079 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $41.92 |
| Cost — claude-opus-5-5 | $41.92 |
| Input tokens (uncached) | 1754 |
| Total input tokens (incl. cache) | 79648793 |
| Output tokens | 516302 |
| Thinking tokens (main thread) | 2596 |
| Cache read tokens | 76599960 |
| Cache write tokens | 3047079 |
| Cache write tokens, main thread (5m / 1h) | 0 / 343639 |
| Cache hit ratio | 0.9617 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 384 | 43385092 | 5464 | 43041069 | 343639 |
| sub-agents | 1370 | 36263701 | 461327 | 33558891 | 2703440 |
| remainder | 0 | 0 | 49511 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 43 |
| Sub-agents spawned / failed / killed | 59 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 279 |
| Time to first token | 1.2s |
| Rate-limit peak | seven_day 0.45 |
