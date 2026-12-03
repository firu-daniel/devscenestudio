# Run analytics — live_push_contract_studio_live_ts_and_the_studioapi_on_membe

## Whole run

| Measure | Value |
|---|---|
| Sessions | 1 (0 incomplete) |
| Span | 22m 47s |
| Wall | 22m 47s |
| Active | 22m 47s |
| Host-suspended | 0.0s |
| Idle | 0.0s |
| Cost | $16.43 |
| Input tokens (uncached) | 640 |
| Total input tokens (incl. cache) | 31222157 |
| Output tokens | 145582 |
| Thinking tokens (main thread) | 2125 |
| Cache read tokens | 29883828 |
| Cache write tokens | 1337689 |
| Cache write tokens, main thread (5m / 1h) | 0 / 283490 |
| Cache hit ratio | 0.9571 |
| Requests | 297 |
| Request latency p50 / p90 / p99 / max | 1.5s / 4.2s / 28.8s / 56.8s |
| Requests over the idle threshold | 0 |
| API retries | 0 |
| Permission denials | 9 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:task-plan-writer — Write task plan — 3m 27s (session 1) |
| Rate-limit peak | seven_day 0.25 |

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

## Session 1 — 2026-12-03T17:25:41.393Z → 2026-12-03T17:48:28.459Z

Session id: `34c1d53f-5529-40a3-8bf5-60b014fc048e`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 22m 47s | 22m 48s | 20m 56s | 0.0s | 0.0s | 22m 47s | none |

### Idle gaps (over 120 s)

None.

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 297 | 1.5s | 4.2s | 28.8s | 56.8s | 0 |
| devscene:architecture-reviewer | 11 | 1.5s | 8.9s | 16.2s | 16.2s | 0 |
| devscene:branch-reviewer | 25 | 1.9s | 8.5s | 28.8s | 28.8s | 0 |
| devscene:committer | 39 | 1.5s | 4.2s | 7.3s | 7.3s | 0 |
| devscene:layer-implementer | 44 | 2.0s | 5.2s | 7.2s | 7.2s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.4s | 1.4s | 1.4s | 1.4s | 0 |
| devscene:review-plan-reviewer | 17 | 2.6s | 5.7s | 7.5s | 7.5s | 0 |
| devscene:skeptic-reviewer | 13 | 2.7s | 5.4s | 7.9s | 7.9s | 0 |
| devscene:statistics-plan-writer | 7 | 1.5s | 17.0s | 17.0s | 17.0s | 0 |
| devscene:task-plan-reviewer | 12 | 1.8s | 3.9s | 7.4s | 7.4s | 0 |
| devscene:task-plan-writer | 13 | 2.5s | 36.5s | 56.8s | 56.8s | 0 |
| orchestrator | 115 | 1.3s | 1.9s | 5.3s | 7.9s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 22 | 17m 03s | 3m 27s |
| Bash | devscene:architecture-reviewer | 9 | 1.7s | 0.2s |
| Bash | devscene:branch-reviewer | 19 | 3.1s | 0.2s |
| Bash | devscene:committer | 63 | 21.1s | 2.4s |
| Bash | devscene:layer-implementer | 37 | 45.2s | 7.4s |
| Bash | devscene:review-plan-reviewer | 16 | 2.9s | 0.2s |
| Bash | devscene:skeptic-reviewer | 12 | 2.3s | 0.2s |
| Bash | devscene:statistics-plan-writer | 8 | 1.3s | 0.2s |
| Bash | devscene:task-plan-reviewer | 10 | 1.8s | 0.2s |
| Bash | devscene:task-plan-writer | 5 | 0.7s | 0.2s |
| Bash | orchestrator | 109 | 1m 07s | 8.4s |
| Edit | devscene:committer | 5 | 0.1s | 0.0s |
| Edit | devscene:layer-implementer | 14 | 0.3s | 0.0s |
| Edit | devscene:task-plan-writer | 2 | 0.0s | 0.0s |
| Edit | orchestrator | 14 | 4.2s | 1.1s |
| Read | devscene:architecture-reviewer | 23 | 0.3s | 0.1s |
| Read | devscene:branch-reviewer | 19 | 0.1s | 0.0s |
| Read | devscene:committer | 3 | 0.0s | 0.0s |
| Read | devscene:layer-implementer | 22 | 0.2s | 0.0s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 25 | 0.2s | 0.0s |
| Read | devscene:skeptic-reviewer | 2 | 0.1s | 0.1s |
| Read | devscene:statistics-plan-writer | 3 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 13 | 0.1s | 0.0s |
| Read | devscene:task-plan-writer | 35 | 0.4s | 0.1s |
| Read | orchestrator | 15 | 3.1s | 1.5s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 4 | 0.1s | 0.0s |
| Write | devscene:layer-implementer | 7 | 0.2s | 0.1s |
| Write | devscene:review-plan-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-writer | 4 | 0.1s | 0.0s |
| Write | orchestrator | 3 | 0.1s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-03T17:46:30.599Z | 8.4s | 4 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T17:36:13.535Z | 7.4s | 84 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T17:44:17.558Z | 6.5s | 91 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T17:43:01.060Z | 6.5s | 84 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T17:43:12.002Z | 6.2s | 84 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T17:34:53.210Z | 3.3s | 1722 | false | false |
| Bash | orchestrator | 2026-12-03T17:48:02.429Z | 2.7s | 288 | false | false |
| Bash | orchestrator | 2026-12-03T17:46:19.141Z | 2.6s | 288 | false | false |
| Bash | devscene:layer-implementer | 2026-12-03T17:34:52.609Z | 2.6s | 1725 | false | false |
| Bash | devscene:committer | 2026-12-03T17:43:56.049Z | 2.4s | 288 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:committer | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/code_reviews/live_push_contract_studio_live_ts_and_the_studioapi_on_membe_code | 3 | 0.6s |
| devscene:committer | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/story_plans/live_push_contract_studio_live_ts_and_the_studioapi_on_membe_story | 3 | 0.6s |
| devscene:committer | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 6 | 11.6s |
| devscene:committer | git branch --show-current | 5 | 0.7s |
| devscene:committer | git log -1 --oneline | 5 | 0.8s |
| devscene:committer | git rev-parse --show-toplevel | 6 | 0.9s |
| devscene:committer | git status --short | 12 | 1.9s |
| devscene:committer | printenv DEVSCENE_MAIN_REPO | 6 | 0.9s |
| devscene:layer-implementer | bash devscene-scripts/typecheck.sh | 3 | 15.2s |
| devscene:layer-implementer | git rev-parse --show-toplevel | 5 | 0.8s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/live_push_contract_studio_live_ts_and_the_studioapi_on_membe_pro | 14 | 2.6s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 17 | 33.3s |
| orchestrator | ls devscene/STOP devscene/PAUSE 2>/dev/null; cat devscene/.dispatch_counter | 16 | 5.6s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt | 3.1s | 1 | 236 | 4 | 25971 | 10089 | 15878 | 0.0023 |
| devscene:task-plan-writer | Write task plan | 3m 27s | 13 | 25138 | 28 | 1170361 | 1039049 | 131284 | 0.1517 |
| devscene:architecture-reviewer | Architecture review of plan | 31.5s | 4 | 3698 | 10 | 291234 | 192959 | 98265 | 0.0231 |
| devscene:task-plan-reviewer | Review task plan | 48.4s | 12 | 5151 | 26 | 859666 | 767791 | 91849 | 0.0354 |
| devscene:layer-implementer | Implement Task 1 (shared) | 1m 20s | 16 | 9123 | 34 | 621902 | 578163 | 43705 | 0.0592 |
| devscene:committer | Commit Task 1 | 28.7s | 7 | 2925 | 16 | 203937 | 176416 | 27505 | 0.021 |
| devscene:layer-implementer | Implement Task 2 (renderer) | 58.7s | 10 | 6719 | 22 | 514438 | 472162 | 42254 | 0.043 |
| devscene:committer | Commit Task 2 | 24.3s | 7 | 2417 | 16 | 192554 | 179278 | 13260 | 0.0178 |
| devscene:layer-implementer | Implement Task 3 (general) | 41.7s | 8 | 3794 | 18 | 367017 | 335407 | 31592 | 0.0306 |
| devscene:committer | Commit Task 3 | 24.0s | 6 | 2479 | 14 | 170170 | 156719 | 13437 | 0.0176 |
| devscene:architecture-reviewer | Architecture review of branch | 30.4s | 7 | 3218 | 16 | 532077 | 437136 | 94925 | 0.0223 |
| devscene:branch-reviewer | End-of-branch code review | 2m 11s | 20 | 15014 | 42 | 1537309 | 1437962 | 99305 | 0.0964 |
| devscene:review-plan-reviewer | Meta-review code review | 44.2s | 10 | 4868 | 22 | 527384 | 455643 | 71719 | 0.0323 |
| devscene:branch-reviewer | Adjust code review per meta | 23.2s | 5 | 2737 | 12 | 163971 | 148445 | 15514 | 0.017 |
| devscene:review-plan-reviewer | Meta-review code review again | 30.9s | 7 | 3650 | 16 | 350771 | 288295 | 62460 | 0.0227 |
| devscene:committer | Commit code review | 15.2s | 5 | 1462 | 12 | 150136 | 123013 | 27111 | 0.0111 |
| devscene:layer-implementer | Fix code-review finding 1 | 32.2s | 6 | 2045 | 14 | 194151 | 164442 | 29695 | 0.0236 |
| devscene:committer | Commit finding 1 fix | 34.9s | 8 | 2783 | 18 | 229723 | 214004 | 15701 | 0.0256 |
| devscene:layer-implementer | Fix code-review finding 2 | 21.7s | 4 | 1549 | 10 | 136981 | 121780 | 15191 | 0.0159 |
| devscene:committer | Commit finding 2 fix | 23.7s | 6 | 2398 | 14 | 168813 | 155556 | 13243 | 0.0173 |
| devscene:skeptic-reviewer | Adversarial skeptic review | 52.1s | 13 | 5438 | 28 | 658258 | 587424 | 70806 | 0.0381 |
| devscene:statistics-plan-writer | Write branch statistics | 33.0s | 7 | 4227 | 16 | 222959 | 193443 | 29500 | 0.0242 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $16.43 |
| Cost — claude-opus-5-5 | $16.43 |
| Input tokens (uncached) | 640 |
| Total input tokens (incl. cache) | 31222157 |
| Output tokens | 145582 |
| Thinking tokens (main thread) | 2125 |
| Cache read tokens | 29883828 |
| Cache write tokens | 1337689 |
| Cache write tokens, main thread (5m / 1h) | 0 / 283490 |
| Cache hit ratio | 0.9571 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 232 | 21932374 | 3038 | 21648652 | 283490 |
| sub-agents | 408 | 9289783 | 111069 | 8235176 | 1054199 |
| remainder | 0 | 0 | 31475 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 9 |
| Sub-agents spawned / failed / killed | 22 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 166 |
| Time to first token | 1.0s |
| Rate-limit peak | seven_day 0.25 |
