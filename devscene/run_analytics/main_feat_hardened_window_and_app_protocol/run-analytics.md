# Run analytics — main_feat_hardened_window_and_app_protocol

## Whole run

| Measure | Value |
|---|---|
| Sessions | 1 (0 incomplete) |
| Span | 18m 42s |
| Wall | 18m 42s |
| Active | 16m 36s |
| Host-suspended | 0.0s |
| Idle | 2m 06s |
| Cost | $10.37 |
| Input tokens (uncached) | 326 |
| Total input tokens (incl. cache) | 16390236 |
| Output tokens | 127127 |
| Thinking tokens (main thread) | 3455 |
| Cache read tokens | 15569069 |
| Cache write tokens | 820841 |
| Cache write tokens, main thread (5m / 1h) | 0 / 202359 |
| Cache hit ratio | 0.9499 |
| Requests | 155 |
| Request latency p50 / p90 / p99 / max | 1.2s / 11.5s / 1m 22s / 2m 06s |
| Requests over the idle threshold | 1 |
| API retries | 0 |
| Permission denials | 12 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:task-plan-writer — Write task plan — 7m 51s (session 1) |
| Rate-limit peak | seven_day 0.2 |

## Network refusals

1 of 1 sessions scanned.

No refused network call.

## Possible network attempts in gate logs (best effort)

Lines in finished Run gates logs that carry a proxy refusal string or a plain connect error (`ECONNREFUSED`, `ENETUNREACH`, `EHOSTUNREACH`, `EAI_AGAIN`). They are listed as possible attempts, not refusals. What this list cannot show:

- a test that catches the error and passes leaves no trace;
- a plain connect error cannot be told apart from a host that is unreachable for another reason;
- on macOS, Seatbelt's own violation records go to the system log, not to the test output;
- a test whose name or output quotes one of these strings is listed too.

No Run gates round log was scanned.

## Session 1 — 2026-12-09T14:53:24.088Z → 2026-12-09T15:12:06.506Z

Session id: `8e9465bb-7b1f-4683-bf5b-6ce1a21fce84`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 18m 42s | 18m 43s | 17m 54s | 0.0s | 2m 06s | 16m 36s | none |

### Idle gaps (over 120 s)

| Start | Length | Context | Class |
|---|---|---|---|
| 2026-12-09T14:56:45.370Z | 2m 06s | devscene:task-plan-writer | in_flight_request |

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 155 | 1.2s | 11.5s | 1m 22s | 2m 06s | 1 |
| devscene:architecture-reviewer | 20 | 1.1s | 12.2s | 37.7s | 37.7s | 0 |
| devscene:layer-implementer | 16 | 2.2s | 11.5s | 31.4s | 31.4s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.1s | 1.1s | 1.1s | 1.1s | 0 |
| devscene:task-plan-reviewer | 23 | 2.2s | 20.9s | 37.9s | 37.9s | 0 |
| devscene:task-plan-writer | 31 | 1.8s | 23.4s | 2m 06s | 2m 06s | 1 |
| orchestrator | 64 | 1.1s | 2.2s | 11.6s | 11.6s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 7 | 15m 57s | 7m 51s |
| Bash | devscene:architecture-reviewer | 10 | 1.5s | 0.2s |
| Bash | devscene:layer-implementer | 13 | 23.9s | 12.2s |
| Bash | devscene:task-plan-reviewer | 12 | 2.1s | 0.2s |
| Bash | devscene:task-plan-writer | 17 | 3.1s | 0.2s |
| Bash | orchestrator | 47 | 17.3s | 2.5s |
| Edit | devscene:layer-implementer | 6 | 0.1s | 0.0s |
| Edit | devscene:task-plan-writer | 4 | 0.1s | 0.0s |
| Edit | orchestrator | 2 | 0.0s | 0.0s |
| Read | devscene:architecture-reviewer | 42 | 0.6s | 0.1s |
| Read | devscene:layer-implementer | 3 | 0.0s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 39 | 0.4s | 0.0s |
| Read | devscene:task-plan-writer | 42 | 0.7s | 0.2s |
| Read | orchestrator | 10 | 0.8s | 0.1s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:architecture-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:layer-implementer | 7 | 0.1s | 0.0s |
| Write | devscene:task-plan-writer | 11 | 0.3s | 0.0s |
| Write | orchestrator | 3 | 0.1s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | devscene:layer-implementer | 2026-12-09T15:10:14.213Z | 12.2s | 2271 | false | false |
| Bash | devscene:layer-implementer | 2026-12-09T15:10:48.150Z | 10.1s | 2863 | false | false |
| Bash | orchestrator | 2026-12-09T15:08:19.244Z | 2.5s | 234 | false | false |
| Bash | orchestrator | 2026-12-09T15:08:12.502Z | 2.3s | 234 | false | false |
| Bash | orchestrator | 2026-12-09T14:54:03.199Z | 2.2s | 234 | false | false |
| Bash | orchestrator | 2026-12-09T15:08:26.000Z | 2.1s | 234 | false | false |
| Bash | orchestrator | 2026-12-09T14:53:26.110Z | 0.4s | 47 | false | false |
| Bash | orchestrator | 2026-12-09T15:08:06.985Z | 0.3s | 226 | false | false |
| Read | devscene:task-plan-writer | 2026-12-09T14:54:49.043Z | 0.2s | 38927 | false | false |
| Bash | orchestrator | 2026-12-09T15:02:10.519Z | 0.2s | 216 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/main_feat_hardened_window_and_app_protocol_progress.md -- "chore | 3 | 0.5s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 4 | 9.3s |
| orchestrator | ls devscene/STOP devscene/PAUSE 2>/dev/null; cat devscene/.dispatch_counter 2>/dev/null \|\| echo 0 | 4 | 0.7s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt | 3.4s | 1 | 319 | 4 | 28066 | 10043 | 18019 | 0.0031 |
| devscene:task-plan-writer | Write task plan | 7m 51s | 27 | 55644 | 56 | 3256638 | 3067580 | 189002 | 0.42 |
| devscene:architecture-reviewer | Architecture review of plan | 1m 17s | 10 | 9039 | 22 | 886854 | 768976 | 117856 | 0.069 |
| devscene:task-plan-writer | Revise task plan | 19.0s | 4 | 2258 | 10 | 132969 | 115511 | 17448 | 0.0169 |
| devscene:architecture-reviewer | Architecture re-review of plan | 56.3s | 10 | 6750 | 22 | 731280 | 648200 | 83058 | 0.0502 |
| devscene:task-plan-reviewer | Review task plan | 2m 58s | 23 | 20248 | 48 | 2255476 | 2130072 | 125356 | 0.1589 |
| devscene:layer-implementer | Implement Task 1 | 2m 30s | 16 | 15409 | 34 | 914967 | 847190 | 67743 | 0.1345 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $10.37 |
| Cost — claude-opus-5-5 | $10.37 |
| Input tokens (uncached) | 326 |
| Total input tokens (incl. cache) | 16390236 |
| Output tokens | 127127 |
| Thinking tokens (main thread) | 3455 |
| Cache read tokens | 15569069 |
| Cache write tokens | 820841 |
| Cache write tokens, main thread (5m / 1h) | 0 / 202359 |
| Cache hit ratio | 0.9499 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 130 | 8183986 | 1309 | 7981497 | 202359 |
| sub-agents | 196 | 8206250 | 109667 | 7587572 | 618482 |
| remainder | 0 | 0 | 16151 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 12 |
| Sub-agents spawned / failed / killed | 7 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 72 |
| Time to first token | 0.8s |
| Rate-limit peak | seven_day 0.2 |
