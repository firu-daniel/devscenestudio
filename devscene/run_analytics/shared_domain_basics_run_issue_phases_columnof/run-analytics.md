# Run analytics — shared_domain_basics_run_issue_phases_columnof

## Whole run

| Measure | Value |
|---|---|
| Sessions | 2 (0 incomplete) |
| Span | 48m 29s |
| Wall | 22m 32s |
| Active | 22m 32s |
| Host-suspended | 0.0s |
| Idle | 0.0s |
| Cost | $17.51 |
| Input tokens (uncached) | 672 |
| Total input tokens (incl. cache) | 31647088 |
| Output tokens | 145991 |
| Thinking tokens (main thread) | 4162 |
| Cache read tokens | 30216977 |
| Cache write tokens | 1429439 |
| Cache write tokens, main thread (5m / 1h) | 0 / 464883 |
| Cache hit ratio | 0.9548 |
| Requests | 313 |
| Request latency p50 / p90 / p99 / max | 1.4s / 4.4s / 21.8s / 52.7s |
| Requests over the idle threshold | 0 |
| API retries | 0 |
| Permission denials | 13 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:user-review-fix-plan-writer — Write user-review fix plan — 2m 04s (session 2) |
| Rate-limit peak | seven_day 0.24 |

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

## Session 1 — 2026-12-03T14:57:27.174Z → 2026-12-03T15:10:38.358Z

Session id: `f9b38a55-778d-4e6f-8ba1-bfbc72fe8067`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 13m 11s | 13m 12s | 12m 17s | 0.0s | 0.0s | 13m 11s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 190 | 1.3s | 4.3s | 22.4s | 52.7s | 0 |
| devscene:architecture-reviewer | 13 | 1.2s | 6.9s | 10.4s | 10.4s | 0 |
| devscene:branch-reviewer | 13 | 2.6s | 13.8s | 22.4s | 22.4s | 0 |
| devscene:committer | 18 | 1.3s | 4.4s | 4.7s | 4.7s | 0 |
| devscene:layer-implementer | 16 | 1.6s | 3.7s | 6.9s | 6.9s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.3s | 1.3s | 1.3s | 1.3s | 0 |
| devscene:review-plan-reviewer | 6 | 1.7s | 4.8s | 4.8s | 4.8s | 0 |
| devscene:skeptic-reviewer | 10 | 2.1s | 2.6s | 13.4s | 13.4s | 0 |
| devscene:statistics-plan-writer | 7 | 1.3s | 15.9s | 15.9s | 15.9s | 0 |
| devscene:task-plan-reviewer | 10 | 1.3s | 2.7s | 3.1s | 3.1s | 0 |
| devscene:task-plan-writer | 12 | 2.3s | 21.8s | 52.7s | 52.7s | 0 |
| orchestrator | 84 | 1.2s | 1.9s | 6.8s | 6.8s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 14 | 9m 07s | 1m 59s |
| Bash | devscene:architecture-reviewer | 10 | 1.3s | 0.1s |
| Bash | devscene:branch-reviewer | 10 | 1.3s | 0.1s |
| Bash | devscene:committer | 32 | 8.1s | 1.7s |
| Bash | devscene:layer-implementer | 14 | 28.0s | 7.3s |
| Bash | devscene:review-plan-reviewer | 5 | 0.6s | 0.1s |
| Bash | devscene:skeptic-reviewer | 10 | 1.3s | 0.1s |
| Bash | devscene:statistics-plan-writer | 8 | 0.9s | 0.1s |
| Bash | devscene:task-plan-reviewer | 7 | 0.8s | 0.1s |
| Bash | devscene:task-plan-writer | 9 | 1.2s | 0.1s |
| Bash | orchestrator | 91 | 48.7s | 5.3s |
| Edit | devscene:committer | 2 | 0.0s | 0.0s |
| Edit | devscene:layer-implementer | 3 | 0.0s | 0.0s |
| Edit | orchestrator | 13 | 0.3s | 0.0s |
| Read | devscene:architecture-reviewer | 21 | 0.2s | 0.0s |
| Read | devscene:branch-reviewer | 10 | 0.1s | 0.0s |
| Read | devscene:committer | 2 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 9 | 0.1s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 7 | 0.0s | 0.0s |
| Read | devscene:skeptic-reviewer | 1 | 0.0s | 0.0s |
| Read | devscene:statistics-plan-writer | 2 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 13 | 0.1s | 0.0s |
| Read | devscene:task-plan-writer | 13 | 0.1s | 0.0s |
| Read | orchestrator | 13 | 2.8s | 1.4s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 2 | 0.0s | 0.0s |
| Write | devscene:layer-implementer | 4 | 0.1s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-writer | 2 | 0.0s | 0.0s |
| Write | orchestrator | 3 | 0.0s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | devscene:layer-implementer | 2026-12-03T15:02:37.919Z | 7.3s | 84 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:02:38.673Z | 7.2s | 1708 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:07:17.725Z | 5.8s | 91 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:02:59.696Z | 5.8s | 54 | false | false |
| Bash | orchestrator | 2026-12-03T15:09:03.253Z | 5.3s | 4 | false | false |
| Bash | orchestrator | 2026-12-03T15:08:03.578Z | 2.7s | 246 | false | false |
| Bash | orchestrator | 2026-12-03T15:08:04.178Z | 2.2s | 134 | true | false |
| Bash | orchestrator | 2026-12-03T15:08:54.092Z | 2.1s | 246 | false | false |
| Bash | orchestrator | 2026-12-03T15:08:04.692Z | 1.8s | 31 | false | false |
| Bash | devscene:committer | 2026-12-03T15:03:38.747Z | 1.7s | 246 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:committer | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 3 | 4.6s |
| devscene:committer | git branch --show-current | 3 | 0.3s |
| devscene:committer | git log -1 --oneline | 3 | 0.3s |
| devscene:committer | git rev-parse --show-toplevel | 3 | 0.3s |
| devscene:committer | git status --short | 6 | 0.7s |
| devscene:committer | printenv DEVSCENE_MAIN_REPO | 3 | 0.3s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/shared_domain_basics_run_issue_phases_columnof_progress.md -- "c | 10 | 1.5s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 13 | 20.7s |
| orchestrator | ls devscene/STOP devscene/PAUSE | 14 | 6.4s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt | 3.0s | 1 | 220 | 4 | 25641 | 10046 | 15591 | 0.0038 |
| devscene:task-plan-writer | Write task plan | 1m 59s | 12 | 13789 | 26 | 979690 | 875168 | 104496 | 0.1513 |
| devscene:architecture-reviewer | Architecture review of plan | 26.1s | 6 | 2875 | 14 | 361110 | 287655 | 73441 | 0.033 |
| devscene:task-plan-reviewer | Review task plan | 43.8s | 10 | 4900 | 22 | 623386 | 547512 | 75852 | 0.0554 |
| devscene:layer-implementer | Implement Task 1 shared layer | 1m 01s | 9 | 5939 | 20 | 402829 | 355177 | 47632 | 0.0783 |
| devscene:committer | Commit Task 1 | 26.3s | 6 | 2853 | 14 | 169754 | 143622 | 26118 | 0.0333 |
| devscene:architecture-reviewer | Branch architecture review | 23.2s | 7 | 2607 | 16 | 548535 | 474072 | 74447 | 0.0294 |
| devscene:branch-reviewer | End-of-branch code review | 1m 36s | 13 | 10927 | 28 | 724053 | 656724 | 67301 | 0.1223 |
| devscene:review-plan-reviewer | Meta-review code review | 19.7s | 6 | 2229 | 14 | 259497 | 212907 | 46576 | 0.025 |
| devscene:committer | Commit code review file | 13.9s | 5 | 1349 | 12 | 144145 | 131237 | 12896 | 0.0176 |
| devscene:layer-implementer | Fix code-review Finding 1 | 25.4s | 7 | 2178 | 16 | 225874 | 209163 | 16695 | 0.0321 |
| devscene:committer | Commit code-review Finding 1 | 22.0s | 7 | 2334 | 16 | 203943 | 187879 | 16048 | 0.0279 |
| devscene:skeptic-reviewer | Adversarial skeptic review | 37.1s | 10 | 4006 | 22 | 390205 | 336386 | 53797 | 0.0469 |
| devscene:statistics-plan-writer | Write branch statistics | 28.1s | 7 | 3751 | 16 | 210217 | 182887 | 27314 | 0.0356 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $10.78 |
| Cost — claude-opus-5-5 | $10.78 |
| Input tokens (uncached) | 410 |
| Total input tokens (incl. cache) | 19403520 |
| Output tokens | 86804 |
| Thinking tokens (main thread) | 2000 |
| Cache read tokens | 18488426 |
| Cache write tokens | 914684 |
| Cache write tokens, main thread (5m / 1h) | 0 / 256480 |
| Cache hit ratio | 0.9528 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 170 | 14134641 | 1946 | 13877991 | 256480 |
| sub-agents | 240 | 5268879 | 59957 | 4610435 | 658204 |
| remainder | 0 | 0 | 24901 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 5 |
| Sub-agents spawned / failed / killed | 14 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 137 |
| Time to first token | 0.8s |
| Rate-limit peak | seven_day 0.24 |

## Session 2 — 2026-12-03T15:36:35.890Z → 2026-12-03T15:45:56.909Z

Session id: `fb0ea768-a9b1-4d73-b322-1da3a296b943`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 9m 21s | 9m 22s | 8m 19s | 0.0s | 0.0s | 9m 21s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 123 | 1.4s | 4.7s | 21.5s | 22.7s | 0 |
| devscene:architecture-reviewer | 8 | 1.4s | 3.9s | 3.9s | 3.9s | 0 |
| devscene:committer | 6 | 1.7s | 4.4s | 4.4s | 4.4s | 0 |
| devscene:layer-implementer | 13 | 2.3s | 6.1s | 6.4s | 6.4s | 0 |
| devscene:layer-reviewer | 8 | 2.4s | 9.5s | 9.5s | 9.5s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.4s | 1.4s | 1.4s | 1.4s | 0 |
| devscene:statistics-plan-writer | 6 | 1.2s | 21.4s | 21.4s | 21.4s | 0 |
| devscene:user-review-fix-plan-writer | 11 | 4.2s | 21.5s | 22.7s | 22.7s | 0 |
| orchestrator | 70 | 1.3s | 1.9s | 6.5s | 6.5s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 7 | 5m 40s | 2m 04s |
| Bash | devscene:architecture-reviewer | 5 | 0.6s | 0.1s |
| Bash | devscene:committer | 11 | 4.0s | 2.8s |
| Bash | devscene:layer-implementer | 11 | 34.9s | 7.6s |
| Bash | devscene:layer-reviewer | 6 | 0.7s | 0.1s |
| Bash | devscene:statistics-plan-writer | 8 | 0.9s | 0.1s |
| Bash | devscene:user-review-fix-plan-writer | 6 | 0.9s | 0.1s |
| Bash | orchestrator | 55 | 43.9s | 9.0s |
| Edit | devscene:committer | 1 | 0.0s | 0.0s |
| Edit | devscene:layer-implementer | 4 | 0.1s | 0.0s |
| Edit | devscene:user-review-fix-plan-writer | 6 | 0.1s | 0.0s |
| Edit | orchestrator | 6 | 0.1s | 0.0s |
| Read | devscene:architecture-reviewer | 14 | 0.1s | 0.0s |
| Read | devscene:committer | 3 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 5 | 0.0s | 0.0s |
| Read | devscene:layer-reviewer | 3 | 0.0s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:statistics-plan-writer | 5 | 0.0s | 0.0s |
| Read | devscene:user-review-fix-plan-writer | 5 | 0.0s | 0.0s |
| Read | orchestrator | 16 | 1.2s | 0.1s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:layer-implementer | 4 | 0.1s | 0.0s |
| Write | devscene:layer-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:user-review-fix-plan-writer | 2 | 0.0s | 0.0s |
| Write | orchestrator | 2 | 0.0s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-03T15:45:21.580Z | 9.0s | 693 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:41:28.066Z | 7.6s | 84 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:41:28.917Z | 7.5s | 1707 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:41:29.566Z | 6.9s | 31 | false | false |
| Bash | orchestrator | 2026-12-03T15:43:45.450Z | 6.3s | 127 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:41:52.487Z | 6.0s | 84 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T15:41:53.188Z | 6.0s | 1708 | false | false |
| Bash | devscene:committer | 2026-12-03T15:43:20.772Z | 2.8s | 246 | false | false |
| Bash | orchestrator | 2026-12-03T15:45:40.067Z | 2.5s | 246 | false | false |
| Bash | orchestrator | 2026-12-03T15:37:24.157Z | 2.4s | 246 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/shared_domain_basics_run_issue_phases_columnof_progress.md -- "c | 6 | 0.9s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 10 | 29.7s |
| orchestrator | cd <repo_root>; ls devscene/STOP devscene/PAUSE 2>&1; echo $(( $(cat devscene/.dispatch_counter) + 1 )) > devscene/.dispatch_counter; cat devscene/.dispatch_cou | 3 | 0.4s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen user review file | 2.8s | 1 | 228 | 4 | 27278 | 10075 | 17199 | 0.0051 |
| devscene:user-review-fix-plan-writer | Write user-review fix plan | 2m 04s | 11 | 14862 | 24 | 613357 | 547292 | 66041 | 0.2214 |
| devscene:architecture-reviewer | Architecture gate on fix plan | 34.0s | 8 | 3890 | 18 | 473736 | 397590 | 76128 | 0.0607 |
| devscene:layer-implementer | Implement user-review finding 1 | 1m 13s | 13 | 7579 | 28 | 528712 | 483593 | 45091 | 0.1315 |
| devscene:layer-reviewer | Review user-review finding 1 | 36.7s | 8 | 3980 | 18 | 270973 | 234660 | 36295 | 0.0654 |
| devscene:committer | Commit user-review finding 1 | 27.3s | 6 | 2736 | 14 | 179615 | 150948 | 28653 | 0.0487 |
| devscene:statistics-plan-writer | Update branch statistics | 41.6s | 6 | 5604 | 14 | 215251 | 178292 | 36945 | 0.0743 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $6.73 |
| Cost — claude-opus-5-5 | $6.73 |
| Input tokens (uncached) | 262 |
| Total input tokens (incl. cache) | 12243568 |
| Output tokens | 59187 |
| Thinking tokens (main thread) | 2162 |
| Cache read tokens | 11728551 |
| Cache write tokens | 514755 |
| Cache write tokens, main thread (5m / 1h) | 0 / 208403 |
| Cache hit ratio | 0.9579 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 142 | 9934646 | 1316 | 9726101 | 208403 |
| sub-agents | 120 | 2308922 | 38879 | 2002450 | 306352 |
| remainder | 0 | 0 | 18992 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 8 |
| Sub-agents spawned / failed / killed | 7 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 89 |
| Time to first token | 1.2s |
| Rate-limit peak | seven_day 0.24 |
