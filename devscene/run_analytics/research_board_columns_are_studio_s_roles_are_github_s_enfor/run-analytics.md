# Run analytics — research_board_columns_are_studio_s_roles_are_github_s_enfor

## Whole run

| Measure | Value |
|---|---|
| Sessions | 1 (0 incomplete) |
| Span | 15m 13s |
| Wall | 15m 13s |
| Active | 15m 13s |
| Host-suspended | 0.0s |
| Idle | 0.0s |
| Cost | $12.00 |
| Input tokens (uncached) | 468 |
| Total input tokens (incl. cache) | 23981243 |
| Output tokens | 95468 |
| Thinking tokens (main thread) | 2006 |
| Cache read tokens | 23032601 |
| Cache write tokens | 948174 |
| Cache write tokens, main thread (5m / 1h) | 0 / 248020 |
| Cache hit ratio | 0.9604 |
| Requests | 219 |
| Request latency p50 / p90 / p99 / max | 1.4s / 4.7s / 21.8s / 38.0s |
| Requests over the idle threshold | 0 |
| API retries | 0 |
| Permission denials | 3 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:task-plan-writer — Write task plan — 2m 58s (session 1) |
| Rate-limit peak | seven_day 0.43 |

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

## Session 1 — 2026-12-04T19:17:28.180Z → 2026-12-04T19:32:41.591Z

Session id: `e483f357-349e-4e71-a285-b53cd99ea75e`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 15m 13s | 15m 14s | 13m 48s | 0.0s | 0.0s | 15m 13s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 219 | 1.4s | 4.7s | 21.8s | 38.0s | 0 |
| devscene:architecture-reviewer | 14 | 1.3s | 6.7s | 7.1s | 7.1s | 0 |
| devscene:branch-reviewer | 18 | 2.7s | 6.4s | 18.0s | 18.0s | 0 |
| devscene:committer | 18 | 1.4s | 4.3s | 4.3s | 4.3s | 0 |
| devscene:layer-implementer | 18 | 2.1s | 3.8s | 6.9s | 6.9s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.4s | 1.4s | 1.4s | 1.4s | 0 |
| devscene:review-plan-reviewer | 5 | 2.0s | 2.6s | 2.6s | 2.6s | 0 |
| devscene:skeptic-reviewer | 9 | 2.2s | 9.2s | 9.2s | 9.2s | 0 |
| devscene:statistics-plan-writer | 6 | 1.5s | 16.8s | 16.8s | 16.8s | 0 |
| devscene:task-plan-reviewer | 8 | 1.6s | 6.3s | 6.3s | 6.3s | 0 |
| devscene:task-plan-writer | 17 | 4.0s | 26.2s | 38.0s | 38.0s | 0 |
| orchestrator | 105 | 1.2s | 1.9s | 6.8s | 7.1s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 14 | 10m 19s | 2m 58s |
| Bash | devscene:architecture-reviewer | 11 | 2.1s | 0.2s |
| Bash | devscene:branch-reviewer | 15 | 2.8s | 0.2s |
| Bash | devscene:committer | 31 | 11.2s | 2.3s |
| Bash | devscene:layer-implementer | 21 | 20.0s | 9.4s |
| Bash | devscene:review-plan-reviewer | 5 | 1.0s | 0.2s |
| Bash | devscene:skeptic-reviewer | 8 | 1.5s | 0.2s |
| Bash | devscene:statistics-plan-writer | 8 | 1.3s | 0.1s |
| Bash | devscene:task-plan-reviewer | 8 | 1.4s | 0.2s |
| Bash | devscene:task-plan-writer | 10 | 2.0s | 0.2s |
| Bash | orchestrator | 87 | 1m 07s | 9.4s |
| Edit | devscene:committer | 2 | 0.0s | 0.0s |
| Edit | devscene:layer-implementer | 4 | 0.1s | 0.0s |
| Edit | devscene:task-plan-writer | 3 | 0.0s | 0.0s |
| Edit | orchestrator | 13 | 5.4s | 1.5s |
| Read | devscene:architecture-reviewer | 19 | 0.3s | 0.1s |
| Read | devscene:branch-reviewer | 9 | 0.0s | 0.0s |
| Read | devscene:committer | 2 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 9 | 0.1s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 10 | 0.1s | 0.0s |
| Read | devscene:skeptic-reviewer | 4 | 0.0s | 0.0s |
| Read | devscene:statistics-plan-writer | 3 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 7 | 0.0s | 0.0s |
| Read | devscene:task-plan-writer | 15 | 0.1s | 0.0s |
| Read | orchestrator | 15 | 3.8s | 1.5s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-writer | 3 | 0.0s | 0.0s |
| Write | orchestrator | 3 | 0.1s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-04T19:30:52.069Z | 9.4s | 4 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T19:23:58.068Z | 9.4s | 204 | false | false |
| Bash | devscene:layer-implementer | 2026-12-04T19:25:13.665Z | 7.1s | 204 | false | false |
| Bash | orchestrator | 2026-12-04T19:29:22.828Z | 2.4s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T19:29:28.999Z | 2.4s | 288 | false | false |
| Bash | devscene:committer | 2026-12-04T19:29:12.576Z | 2.3s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T19:18:13.506Z | 2.2s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T19:22:47.534Z | 2.2s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T19:30:37.213Z | 2.1s | 288 | false | false |
| Bash | orchestrator | 2026-12-04T19:32:18.293Z | 2.1s | 288 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:committer | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 3 | 6.5s |
| devscene:committer | git branch --show-current | 3 | 0.4s |
| devscene:committer | git log -1 --oneline | 3 | 0.4s |
| devscene:committer | git rev-parse --show-toplevel | 3 | 0.4s |
| devscene:committer | git status --short | 6 | 0.9s |
| devscene:committer | printenv DEVSCENE_MAIN_REPO | 3 | 0.4s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/research_board_columns_are_studio_s_roles_are_github_s_enfor_pro | 14 | 2.8s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 16 | 34.7s |
| orchestrator | ls devscene/STOP devscene/PAUSE 2>/dev/null; cat devscene/.dispatch_counter 2>/dev/null \|\| echo 0 | 11 | 5.0s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt | 3.5s | 1 | 267 | 4 | 27223 | 10088 | 17131 | 0.0039 |
| devscene:task-plan-writer | Write task plan | 2m 58s | 17 | 21069 | 36 | 1476007 | 1363163 | 112808 | 0.195 |
| devscene:architecture-reviewer | Architecture plan review | 24.8s | 6 | 2778 | 14 | 371644 | 274983 | 96647 | 0.0272 |
| devscene:task-plan-reviewer | Task plan review | 37.2s | 8 | 3939 | 18 | 394783 | 327460 | 67305 | 0.0407 |
| devscene:layer-implementer | Implement Task 1 | 1m 02s | 11 | 6100 | 24 | 496909 | 449222 | 47663 | 0.0689 |
| devscene:committer | Commit Task 1 | 23.9s | 6 | 2427 | 14 | 170678 | 144387 | 26277 | 0.0262 |
| devscene:layer-implementer | Implement Task 2 | 36.2s | 7 | 3287 | 16 | 310165 | 279694 | 30455 | 0.0397 |
| devscene:committer | Commit Task 2 | 22.8s | 7 | 2274 | 16 | 195845 | 181871 | 13958 | 0.025 |
| devscene:architecture-reviewer | Branch architecture review | 27.7s | 8 | 2849 | 18 | 388480 | 338258 | 50204 | 0.0304 |
| devscene:branch-reviewer | End-of-branch code review | 1m 29s | 18 | 9584 | 38 | 1069360 | 993453 | 75869 | 0.0976 |
| devscene:review-plan-reviewer | Meta-review code review | 24.7s | 5 | 2771 | 12 | 236644 | 171857 | 64775 | 0.0271 |
| devscene:committer | Commit code review index | 15.6s | 5 | 1408 | 12 | 139580 | 127825 | 11743 | 0.0172 |
| devscene:skeptic-reviewer | Adversarial skeptic review | 39.8s | 9 | 4074 | 20 | 350540 | 301149 | 49371 | 0.0436 |
| devscene:statistics-plan-writer | Write branch statistics | 32.7s | 6 | 4233 | 14 | 214581 | 178619 | 35948 | 0.0359 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $12.00 |
| Cost — claude-opus-5-5 | $12.00 |
| Input tokens (uncached) | 468 |
| Total input tokens (incl. cache) | 23981243 |
| Output tokens | 95468 |
| Thinking tokens (main thread) | 2006 |
| Cache read tokens | 23032601 |
| Cache write tokens | 948174 |
| Cache write tokens, main thread (5m / 1h) | 0 / 248020 |
| Cache hit ratio | 0.9604 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 212 | 18138804 | 2520 | 17890572 | 248020 |
| sub-agents | 256 | 5842439 | 67060 | 5142029 | 700154 |
| remainder | 0 | 0 | 25888 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 3 |
| Sub-agents spawned / failed / killed | 14 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 135 |
| Time to first token | 0.9s |
| Rate-limit peak | seven_day 0.43 |
