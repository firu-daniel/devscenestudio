# Run analytics — renderer_guards_window_studio_lint_ban_no_fixture_code_in_th

## Whole run

| Measure | Value |
|---|---|
| Sessions | 1 (0 incomplete) |
| Span | 11m 40s |
| Wall | 11m 40s |
| Active | 11m 40s |
| Host-suspended | 0.0s |
| Idle | 0.0s |
| Cost | $8.02 |
| Input tokens (uncached) | 320 |
| Total input tokens (incl. cache) | 14741899 |
| Output tokens | 75740 |
| Thinking tokens (main thread) | 2269 |
| Cache read tokens | 14126746 |
| Cache write tokens | 614833 |
| Cache write tokens, main thread (5m / 1h) | 0 / 200317 |
| Cache hit ratio | 0.9583 |
| Requests | 151 |
| Request latency p50 / p90 / p99 / max | 1.6s / 6.0s / 34.6s / 41.5s |
| Requests over the idle threshold | 0 |
| API retries | 0 |
| Permission denials | 7 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:branch-reviewer — B.1 end-of-branch code review — 2m 59s (session 1) |
| Rate-limit peak | seven_day 0.36 |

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

## Session 1 — 2026-12-04T11:28:42.526Z → 2026-12-04T11:40:23.472Z

Session id: `0e0e81b6-7eba-4359-981d-9322e792cf86`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 11m 40s | 11m 42s | 10m 47s | 0.0s | 0.0s | 11m 40s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 151 | 1.6s | 6.0s | 34.6s | 41.5s | 0 |
| devscene:architecture-reviewer | 9 | 1.6s | 9.4s | 9.4s | 9.4s | 0 |
| devscene:branch-reviewer | 18 | 3.0s | 34.6s | 41.5s | 41.5s | 0 |
| devscene:committer | 11 | 1.6s | 3.3s | 6.0s | 6.0s | 0 |
| devscene:layer-implementer | 13 | 2.0s | 12.6s | 16.5s | 16.5s | 0 |
| devscene:review-plan-reviewer | 6 | 1.8s | 8.2s | 8.2s | 8.2s | 0 |
| devscene:skeptic-reviewer | 11 | 2.7s | 11.6s | 17.2s | 17.2s | 0 |
| devscene:statistics-plan-writer | 6 | 1.1s | 17.3s | 17.3s | 17.3s | 0 |
| orchestrator | 77 | 1.2s | 2.1s | 7.1s | 7.1s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 8 | 7m 49s | 2m 59s |
| Bash | devscene:architecture-reviewer | 10 | 1.3s | 0.1s |
| Bash | devscene:branch-reviewer | 14 | 1.9s | 0.1s |
| Bash | devscene:committer | 21 | 7.2s | 2.8s |
| Bash | devscene:layer-implementer | 8 | 0.9s | 0.1s |
| Bash | devscene:review-plan-reviewer | 6 | 0.8s | 0.1s |
| Bash | devscene:skeptic-reviewer | 12 | 1.6s | 0.1s |
| Bash | devscene:statistics-plan-writer | 6 | 0.7s | 0.1s |
| Bash | orchestrator | 71 | 57.7s | 10.3s |
| Edit | devscene:committer | 1 | 0.0s | 0.0s |
| Edit | devscene:layer-implementer | 4 | 0.0s | 0.0s |
| Edit | orchestrator | 11 | 0.3s | 0.0s |
| Read | devscene:architecture-reviewer | 9 | 0.0s | 0.0s |
| Read | devscene:branch-reviewer | 12 | 0.1s | 0.0s |
| Read | devscene:committer | 2 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 5 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 7 | 0.0s | 0.0s |
| Read | devscene:statistics-plan-writer | 3 | 0.0s | 0.0s |
| Read | orchestrator | 9 | 3.9s | 1.5s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 3 | 0.0s | 0.0s |
| Write | devscene:layer-implementer | 1 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | orchestrator | 1 | 0.0s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-04T11:38:36.291Z | 10.3s | 4 | false | false |
| Bash | orchestrator | 2026-12-04T11:30:09.134Z | 3.3s | 288 | false | false |
| Bash | devscene:committer | 2026-12-04T11:34:19.649Z | 2.8s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:38:14.669Z | 2.4s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:34:37.476Z | 2.3s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:30:17.018Z | 2.2s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:39:57.509Z | 2.2s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:39:30.636Z | 2.2s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:38:52.102Z | 2.2s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T11:36:41.761Z | 2.2s | 288 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:committer | git status --short | 4 | 0.4s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/renderer_guards_window_studio_lint_ban_no_fixture_code_in_th_pro | 11 | 1.6s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 13 | 29.9s |
| orchestrator | ls devscene/STOP devscene/PAUSE 2>/dev/null; cat devscene/.dispatch_counter 2>/dev/null \|\| echo 0 | 5 | 5.1s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:architecture-reviewer | A2 architecture review of branch | 34.9s | 9 | 3800 | 20 | 618696 | 540141 | 78535 | 0.0498 |
| devscene:branch-reviewer | B.1 end-of-branch code review | 2m 59s | 18 | 20439 | 38 | 1234298 | 1131438 | 102822 | 0.2564 |
| devscene:review-plan-reviewer | B.2 meta-review of code review | 31.1s | 6 | 3461 | 14 | 252278 | 197644 | 54620 | 0.0444 |
| devscene:committer | B.3 commit code-review file | 18.9s | 5 | 1784 | 12 | 140331 | 115596 | 24723 | 0.027 |
| devscene:layer-implementer | C Item 1 general fix | 1m 10s | 13 | 8737 | 28 | 557339 | 507243 | 50068 | 0.1006 |
| devscene:committer | C Item 1 commit disposition | 25.1s | 6 | 2704 | 14 | 177662 | 162568 | 15080 | 0.0359 |
| devscene:skeptic-reviewer | C2.1 adversarial skeptic review | 1m 19s | 11 | 8709 | 24 | 484767 | 425006 | 59737 | 0.114 |
| devscene:statistics-plan-writer | D.1 write branch statistics | 29.7s | 6 | 3789 | 14 | 189603 | 160658 | 28931 | 0.0424 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $8.02 |
| Cost — claude-opus-5-5 | $8.02 |
| Input tokens (uncached) | 320 |
| Total input tokens (incl. cache) | 14741899 |
| Output tokens | 75740 |
| Thinking tokens (main thread) | 2269 |
| Cache read tokens | 14126746 |
| Cache write tokens | 614833 |
| Cache write tokens, main thread (5m / 1h) | 0 / 200317 |
| Cache hit ratio | 0.9583 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 156 | 11086925 | 1688 | 10886452 | 200317 |
| sub-agents | 164 | 3654974 | 53423 | 3240294 | 414516 |
| remainder | 0 | 0 | 20629 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 7 |
| Sub-agents spawned / failed / killed | 8 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 103 |
| Time to first token | 1.0s |
| Rate-limit peak | seven_day 0.36 |
