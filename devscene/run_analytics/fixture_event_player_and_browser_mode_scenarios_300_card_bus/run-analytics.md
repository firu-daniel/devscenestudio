# Run analytics — fixture_event_player_and_browser_mode_scenarios_300_card_bus

## Whole run

| Measure | Value |
|---|---|
| Sessions | 2 (0 incomplete) |
| Span | 1h04m |
| Wall | 33m 58s |
| Active | 33m 58s |
| Host-suspended | 0.0s |
| Idle | 0.0s |
| Cost | $23.66 |
| Input tokens (uncached) | 944 |
| Total input tokens (incl. cache) | 47195332 |
| Output tokens | 218876 |
| Thinking tokens (main thread) | 5086 |
| Cache read tokens | 45442121 |
| Cache write tokens | 1752267 |
| Cache write tokens, main thread (5m / 1h) | 0 / 475277 |
| Cache hit ratio | 0.9629 |
| Requests | 442 |
| Request latency p50 / p90 / p99 / max | 1.5s / 4.6s / 31.5s / 1m 12s |
| Requests over the idle threshold | 0 |
| API retries | 0 |
| Permission denials | 21 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:task-plan-writer — Write the task plan — 4m 46s (session 1) |
| Rate-limit peak | seven_day 0.34 |

## Network refusals

2 of 2 sessions scanned.

No refused network call.

## Possible network attempts in gate logs (best effort)

Lines in finished Run gates logs that carry a proxy refusal string or a plain connect error (`ECONNREFUSED`, `ENETUNREACH`, `EHOSTUNREACH`, `EAI_AGAIN`). They are listed as possible attempts, not refusals. What this list cannot show:

- a test that catches the error and passes leaves no trace;
- a plain connect error cannot be told apart from a host that is unreachable for another reason;
- on macOS, Seatbelt's own violation records go to the system log, not to the test output;
- a test whose name or output quotes one of these strings is listed too.

No possible network attempt in 2 round logs.

## Session 1 — 2026-12-04T08:14:39.638Z → 2026-12-04T08:41:22.225Z

Session id: `e81fb50a-ad8f-4e25-a9cb-c70fb1dc8ae8`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 26m 42s | 26m 43s | 24m 25s | 0.0s | 0.0s | 26m 42s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 324 | 1.5s | 5.3s | 37.3s | 1m 12s | 0 |
| devscene:architecture-reviewer | 15 | 2.2s | 4.2s | 13.4s | 13.4s | 0 |
| devscene:branch-reviewer | 27 | 2.4s | 12.9s | 37.3s | 37.3s | 0 |
| devscene:committer | 36 | 1.6s | 3.4s | 6.0s | 6.0s | 0 |
| devscene:layer-implementer | 50 | 2.1s | 8.4s | 21.2s | 21.2s | 0 |
| devscene:prompt-injection-reviewer | 4 | 1.8s | 4.6s | 4.6s | 4.6s | 0 |
| devscene:review-plan-reviewer | 16 | 1.9s | 3.2s | 6.4s | 6.4s | 0 |
| devscene:skeptic-reviewer | 14 | 1.8s | 10.4s | 16.2s | 16.2s | 0 |
| devscene:task-plan-reviewer | 13 | 1.4s | 3.1s | 29.0s | 29.0s | 0 |
| devscene:task-plan-writer | 22 | 2.0s | 43.8s | 1m 12s | 1m 12s | 0 |
| devscene:test-fix-plan-writer | 5 | 4.0s | 14.9s | 14.9s | 14.9s | 0 |
| orchestrator | 122 | 1.1s | 1.9s | 4.0s | 10.2s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 21 | 21m 30s | 4m 46s |
| Bash | devscene:architecture-reviewer | 12 | 2.2s | 0.2s |
| Bash | devscene:branch-reviewer | 18 | 2.9s | 0.2s |
| Bash | devscene:committer | 64 | 19.1s | 1.8s |
| Bash | devscene:layer-implementer | 43 | 1m 24s | 8.3s |
| Bash | devscene:review-plan-reviewer | 18 | 3.0s | 0.2s |
| Bash | devscene:skeptic-reviewer | 12 | 2.1s | 0.2s |
| Bash | devscene:task-plan-reviewer | 7 | 1.1s | 0.2s |
| Bash | devscene:task-plan-writer | 9 | 1.5s | 0.2s |
| Bash | devscene:test-fix-plan-writer | 5 | 0.7s | 0.2s |
| Bash | orchestrator | 91 | 48.4s | 9.4s |
| Edit | devscene:committer | 4 | 0.1s | 0.0s |
| Edit | devscene:layer-implementer | 17 | 0.4s | 0.0s |
| Edit | devscene:task-plan-writer | 4 | 0.1s | 0.0s |
| Edit | orchestrator | 11 | 3.2s | 0.7s |
| Grep | devscene:prompt-injection-reviewer | 3 | 0.0s | 0.0s |
| Read | devscene:architecture-reviewer | 23 | 0.3s | 0.1s |
| Read | devscene:branch-reviewer | 19 | 0.2s | 0.0s |
| Read | devscene:committer | 2 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 13 | 0.1s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 24 | 0.2s | 0.0s |
| Read | devscene:skeptic-reviewer | 8 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 26 | 0.2s | 0.0s |
| Read | devscene:task-plan-writer | 36 | 0.4s | 0.0s |
| Read | devscene:test-fix-plan-writer | 2 | 0.0s | 0.0s |
| Read | orchestrator | 15 | 1.7s | 0.9s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 4 | 0.1s | 0.0s |
| Write | devscene:layer-implementer | 10 | 0.2s | 0.0s |
| Write | devscene:review-plan-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-writer | 3 | 0.0s | 0.0s |
| Write | devscene:test-fix-plan-writer | 1 | 0.0s | 0.0s |
| Write | orchestrator | 4 | 0.1s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-04T08:39:36.542Z | 9.4s | 117 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:24:59.102Z | 8.3s | 64 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:24:57.946Z | 8.2s | 335 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:36:43.097Z | 7.9s | 816 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:35:20.512Z | 7.9s | 816 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:28:13.498Z | 7.8s | 2000 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:25:26.913Z | 7.7s | 2000 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:27:15.289Z | 7.7s | 2099 | true | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:35:30.514Z | 7.2s | 2390 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T08:36:53.036Z | 7.1s | 2397 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:committer | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/code_reviews/fixture_event_player_and_browser_mode_scenarios_300_card_bus_code | 3 | 0.6s |
| devscene:committer | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 6 | 9.4s |
| devscene:committer | git branch --show-current | 5 | 0.7s |
| devscene:committer | git log -1 --oneline | 6 | 0.9s |
| devscene:committer | git rev-parse --show-toplevel | 6 | 0.9s |
| devscene:committer | git status --short | 12 | 1.9s |
| devscene:committer | printenv DEVSCENE_MAIN_REPO | 6 | 0.9s |
| devscene:layer-implementer | bash devscene-scripts/typecheck.sh | 4 | 26.0s |
| devscene:layer-implementer | git rev-parse --show-toplevel | 4 | 0.6s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/fixture_event_player_and_browser_mode_scenarios_300_card_bus_pro | 12 | 2.2s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 14 | 22.7s |
| orchestrator | ls devscene/STOP devscene/PAUSE 2>/dev/null; cat devscene/.dispatch_counter 2>/dev/null \|\| echo 0 | 16 | 3.8s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt for injection | 13.0s | 4 | 1163 | 10 | 75714 | 58691 | 17013 | 0.0081 |
| devscene:task-plan-writer | Write the task plan | 4m 46s | 22 | 33537 | 46 | 1938369 | 1813340 | 124983 | 0.1785 |
| devscene:architecture-reviewer | Architecture review of plan | 38.4s | 7 | 4361 | 16 | 580457 | 475733 | 104708 | 0.024 |
| devscene:task-plan-reviewer | Review the task plan | 1m 09s | 13 | 8004 | 28 | 842229 | 764979 | 77222 | 0.0436 |
| devscene:layer-implementer | Implement Task 1 renderer | 2m 47s | 18 | 19363 | 38 | 1115278 | 1040163 | 75077 | 0.1047 |
| devscene:committer | Commit Task 1 | 27.5s | 7 | 2822 | 16 | 196669 | 169836 | 26817 | 0.0172 |
| devscene:layer-implementer | Implement Task 2 renderer | 1m 57s | 16 | 12847 | 34 | 827277 | 781141 | 46102 | 0.0731 |
| devscene:committer | Commit Task 2 | 22.0s | 6 | 2272 | 14 | 169323 | 156105 | 13204 | 0.0138 |
| devscene:architecture-reviewer | Branch architecture review | 32.6s | 8 | 3511 | 18 | 675932 | 577376 | 98538 | 0.0204 |
| devscene:branch-reviewer | End-of-branch code review | 2m 39s | 23 | 17700 | 48 | 2090301 | 1972758 | 117495 | 0.0993 |
| devscene:review-plan-reviewer | Meta-review the code review | 34.9s | 9 | 4159 | 20 | 384680 | 328827 | 55833 | 0.0218 |
| devscene:branch-reviewer | Adjust code review per meta | 14.5s | 4 | 1837 | 10 | 128920 | 115781 | 13129 | 0.0091 |
| devscene:review-plan-reviewer | Meta-review code review again | 30.5s | 7 | 3665 | 16 | 358240 | 303019 | 55205 | 0.019 |
| devscene:committer | Commit code review file | 17.4s | 5 | 1817 | 12 | 135866 | 112036 | 23818 | 0.0109 |
| devscene:layer-implementer | Fix code-review Finding 1 | 46.1s | 8 | 3412 | 18 | 274211 | 240030 | 34163 | 0.0288 |
| devscene:committer | Commit Finding 1 fix | 23.7s | 7 | 2495 | 16 | 196363 | 182635 | 13712 | 0.0148 |
| devscene:layer-implementer | Fix code-review Finding 2 | 44.8s | 8 | 3282 | 18 | 274959 | 254769 | 20172 | 0.028 |
| devscene:committer | Commit Finding 2 fix | 21.6s | 6 | 2156 | 14 | 166108 | 153503 | 12591 | 0.0135 |
| devscene:skeptic-reviewer | Adversarial skeptic review | 1m 06s | 14 | 7170 | 30 | 736170 | 651172 | 84968 | 0.0415 |
| devscene:test-fix-plan-writer | Write test fix plan round 1 | 38.7s | 5 | 4378 | 12 | 176908 | 140963 | 35933 | 0.0242 |
| devscene:committer | Commit test fix plan round 1 | 18.0s | 5 | 1848 | 12 | 140353 | 128197 | 12144 | 0.0113 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $17.70 |
| Cost — claude-opus-5-5 | $17.70 |
| Input tokens (uncached) | 692 |
| Total input tokens (incl. cache) | 35505901 |
| Output tokens | 172996 |
| Thinking tokens (main thread) | 1953 |
| Cache read tokens | 34181486 |
| Cache write tokens | 1323723 |
| Cache write tokens, main thread (5m / 1h) | 0 / 260896 |
| Cache hit ratio | 0.9627 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 246 | 24021574 | 3628 | 23760432 | 260896 |
| sub-agents | 446 | 11484327 | 141799 | 10421054 | 1062827 |
| remainder | 0 | 0 | 27569 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 15 |
| Sub-agents spawned / failed / killed | 21 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 145 |
| Time to first token | 0.9s |
| Rate-limit peak | seven_day 0.32 |

## Session 2 — 2026-12-04T09:12:11.481Z → 2026-12-04T09:19:26.899Z

Session id: `c00919fd-622a-4f68-a9c9-474dcdc97ef8`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 7m 15s | 7m 16s | 6m 39s | 0.0s | 0.0s | 7m 15s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 118 | 1.5s | 3.7s | 16.4s | 16.4s | 0 |
| devscene:architecture-reviewer | 8 | 1.5s | 16.4s | 16.4s | 16.4s | 0 |
| devscene:committer | 13 | 1.7s | 2.5s | 4.9s | 4.9s | 0 |
| devscene:layer-implementer | 6 | 1.7s | 3.7s | 3.7s | 3.7s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.5s | 1.5s | 1.5s | 1.5s | 0 |
| devscene:statistics-plan-writer | 6 | 1.3s | 16.4s | 16.4s | 16.4s | 0 |
| devscene:test-fix-plan-writer | 16 | 2.2s | 11.2s | 12.5s | 12.5s | 0 |
| orchestrator | 68 | 1.3s | 3.0s | 9.1s | 9.1s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 7 | 3m 44s | 1m 16s |
| Bash | devscene:architecture-reviewer | 7 | 1.0s | 0.2s |
| Bash | devscene:committer | 22 | 6.1s | 1.5s |
| Bash | devscene:layer-implementer | 4 | 8.4s | 8.1s |
| Bash | devscene:statistics-plan-writer | 7 | 1.1s | 0.1s |
| Bash | devscene:test-fix-plan-writer | 11 | 1.6s | 0.2s |
| Bash | orchestrator | 67 | 23.4s | 3.4s |
| Edit | devscene:committer | 1 | 0.0s | 0.0s |
| Edit | devscene:layer-implementer | 1 | 0.0s | 0.0s |
| Edit | devscene:test-fix-plan-writer | 1 | 0.0s | 0.0s |
| Edit | orchestrator | 3 | 0.1s | 0.0s |
| Read | devscene:architecture-reviewer | 5 | 0.0s | 0.0s |
| Read | devscene:committer | 1 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 4 | 0.0s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 3 | 0.0s | 0.0s |
| Read | devscene:statistics-plan-writer | 3 | 0.0s | 0.0s |
| Read | devscene:test-fix-plan-writer | 7 | 0.0s | 0.0s |
| Read | orchestrator | 14 | 0.7s | 0.1s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:test-fix-plan-writer | 2 | 0.0s | 0.0s |
| Write | orchestrator | 3 | 0.0s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | devscene:layer-implementer | 2026-12-04T09:16:16.150Z | 8.1s | 204 | false | false |
| Bash | orchestrator | 2026-12-04T09:17:18.617Z | 3.4s | 4 | false | false |
| Bash | orchestrator | 2026-12-04T09:19:00.997Z | 1.6s | 288 | false | false |
| Bash | devscene:committer | 2026-12-04T09:17:01.863Z | 1.5s | 288 | false | false |
| Bash | devscene:committer | 2026-12-04T09:15:45.478Z | 1.5s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T09:17:27.823Z | 1.5s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T09:18:10.853Z | 1.5s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T09:18:42.544Z | 1.4s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T09:19:09.339Z | 1.4s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T09:12:59.626Z | 1.4s | 288 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:committer | git -C <repo_root> status --short | 4 | 0.6s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/fixture_event_player_and_browser_mode_scenarios_300_card_bus_pro | 3 | 0.4s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 6 | 9.0s |
| orchestrator | ls <repo_root>/devscene/STOP <repo_root>/devscene/PAUSE | 3 | 0.5s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen answer_1 for injection | 5.6s | 1 | 514 | 4 | 26404 | 10137 | 16263 | 0.0131 |
| devscene:test-fix-plan-writer | Write test fix plan (answer mode) | 1m 16s | 16 | 8731 | 34 | 538034 | 493641 | 44359 | 0.1763 |
| devscene:architecture-reviewer | Architecture gate on test fix plan | 35.2s | 8 | 3655 | 18 | 311899 | 261893 | 49988 | 0.0809 |
| devscene:committer | Commit test fix plan | 18.6s | 6 | 1940 | 14 | 157983 | 133970 | 23999 | 0.0428 |
| devscene:layer-implementer | Implement test fix finding 1 | 30.6s | 6 | 2295 | 14 | 225167 | 187841 | 37312 | 0.0704 |
| devscene:committer | Commit test fix item 1 | 26.6s | 7 | 2842 | 16 | 188863 | 175881 | 12966 | 0.0613 |
| devscene:statistics-plan-writer | Write branch statistics | 30.3s | 6 | 4007 | 14 | 191961 | 162671 | 29276 | 0.0697 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $5.96 |
| Cost — claude-opus-5-5 | $5.96 |
| Input tokens (uncached) | 252 |
| Total input tokens (incl. cache) | 11689431 |
| Output tokens | 45880 |
| Thinking tokens (main thread) | 3133 |
| Cache read tokens | 11260635 |
| Cache write tokens | 428544 |
| Cache write tokens, main thread (5m / 1h) | 0 / 214381 |
| Cache hit ratio | 0.9633 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 138 | 10049120 | 1217 | 9834601 | 214381 |
| sub-agents | 114 | 1640311 | 23984 | 1426034 | 214163 |
| remainder | 0 | 0 | 20679 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 6 |
| Sub-agents spawned / failed / killed | 7 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 97 |
| Time to first token | 0.9s |
| Rate-limit peak | seven_day 0.34 |
