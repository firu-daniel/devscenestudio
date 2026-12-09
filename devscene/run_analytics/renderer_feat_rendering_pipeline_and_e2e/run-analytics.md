# Run analytics — renderer_feat_rendering_pipeline_and_e2e

## Whole run

| Measure | Value |
|---|---|
| Sessions | 1 (0 incomplete) |
| Span | 1h24m |
| Wall | 1h24m |
| Active | 1h21m |
| Host-suspended | 0.0s |
| Idle | 2m 11s |
| Cost | $43.66 |
| Input tokens (uncached) | 1650 |
| Total input tokens (incl. cache) | 84696372 |
| Output tokens | 540704 |
| Thinking tokens (main thread) | 4544 |
| Cache read tokens | 81587799 |
| Cache write tokens | 3106923 |
| Cache write tokens, main thread (5m / 1h) | 0 / 328512 |
| Cache hit ratio | 0.9633 |
| Requests | 778 |
| Request latency p50 / p90 / p99 / max | 1.9s / 10.7s / 40.9s / 2m 11s |
| Requests over the idle threshold | 1 |
| API retries | 0 |
| Permission denials | 31 |
| Sub-agents failed / killed | 0 / 0 |
| Slowest sub-agent | devscene:task-plan-writer — Write task plan — 12m 47s (session 1) |
| Rate-limit peak | seven_day 0.09 |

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

## Session 1 — 2026-12-08T12:43:16.266Z → 2026-12-08T14:07:19.345Z

Session id: `c2d619eb-5ef1-4aa1-a887-7e353729bd1b`

### Time

| Wall | duration_ms | duration_api_ms | Host-suspended | Idle | Active | Suspend source |
|---|---|---|---|---|---|---|
| 1h24m | 1h24m | 1h16m | 0.0s | 2m 11s | 1h21m | none |

### Idle gaps (over 120 s)

| Start | Length | Context | Class |
|---|---|---|---|
| 2026-12-08T12:46:38.278Z | 2m 11s | devscene:task-plan-writer | in_flight_request |

### Request latency

| Context | Requests | p50 | p90 | p99 | Max | Over threshold |
|---|---|---|---|---|---|---|
| all | 778 | 1.9s | 10.7s | 40.9s | 2m 11s | 1 |
| devscene:architecture-reviewer | 51 | 1.6s | 11.0s | 18.9s | 18.9s | 0 |
| devscene:branch-reviewer | 38 | 3.0s | 14.6s | 42.5s | 42.5s | 0 |
| devscene:committer | 99 | 1.6s | 4.2s | 7.0s | 7.0s | 0 |
| devscene:layer-implementer | 212 | 2.4s | 14.6s | 37.4s | 1m 20s | 0 |
| devscene:prompt-injection-reviewer | 1 | 1.3s | 1.3s | 1.3s | 1.3s | 0 |
| devscene:review-plan-reviewer | 14 | 1.5s | 5.1s | 5.4s | 5.4s | 0 |
| devscene:skeptic-reviewer | 31 | 2.2s | 10.7s | 14.9s | 14.9s | 0 |
| devscene:statistics-plan-writer | 8 | 1.7s | 15.8s | 15.8s | 15.8s | 0 |
| devscene:task-plan-reviewer | 83 | 2.5s | 18.0s | 56.5s | 56.5s | 0 |
| devscene:task-plan-writer | 61 | 3.3s | 30.7s | 2m 11s | 2m 11s | 1 |
| orchestrator | 180 | 1.1s | 1.9s | 8.1s | 13.4s | 0 |

### Tool time

| Tool | Context | Calls | Total | Max |
|---|---|---|---|---|
| Agent — sub-agent wall time | orchestrator | 46 | 1h15m | 12m 47s |
| Bash | devscene:architecture-reviewer | 30 | 6.8s | 0.2s |
| Bash | devscene:branch-reviewer | 30 | 6.4s | 0.2s |
| Bash | devscene:committer | 155 | 59.2s | 2.8s |
| Bash | devscene:layer-implementer | 155 | 5m 35s | 14.5s |
| Bash | devscene:review-plan-reviewer | 13 | 2.7s | 0.2s |
| Bash | devscene:skeptic-reviewer | 25 | 17.3s | 12.2s |
| Bash | devscene:statistics-plan-writer | 9 | 1.9s | 0.2s |
| Bash | devscene:task-plan-reviewer | 49 | 10.6s | 0.3s |
| Bash | devscene:task-plan-writer | 35 | 7.8s | 0.2s |
| Bash | orchestrator | 169 | 1m 30s | 23.0s |
| Edit | devscene:committer | 13 | 0.4s | 0.0s |
| Edit | devscene:layer-implementer | 101 | 3.1s | 0.0s |
| Edit | devscene:task-plan-writer | 27 | 0.8s | 0.0s |
| Edit | orchestrator | 15 | 0.4s | 0.0s |
| Read | devscene:architecture-reviewer | 99 | 1.4s | 0.1s |
| Read | devscene:branch-reviewer | 15 | 0.1s | 0.0s |
| Read | devscene:committer | 17 | 0.2s | 0.0s |
| Read | devscene:layer-implementer | 74 | 1.0s | 0.1s |
| Read | devscene:prompt-injection-reviewer | 2 | 0.0s | 0.0s |
| Read | devscene:review-plan-reviewer | 22 | 0.2s | 0.0s |
| Read | devscene:skeptic-reviewer | 6 | 0.2s | 0.1s |
| Read | devscene:statistics-plan-writer | 2 | 0.0s | 0.0s |
| Read | devscene:task-plan-reviewer | 106 | 1.3s | 0.0s |
| Read | devscene:task-plan-writer | 30 | 0.6s | 0.1s |
| Read | orchestrator | 17 | 1.1s | 0.1s |
| Skill | orchestrator | 1 | 0.0s | 0.0s |
| Write | devscene:architecture-reviewer | 1 | 0.0s | 0.0s |
| Write | devscene:branch-reviewer | 2 | 0.0s | 0.0s |
| Write | devscene:layer-implementer | 23 | 0.6s | 0.0s |
| Write | devscene:skeptic-reviewer | 2 | 0.0s | 0.0s |
| Write | devscene:statistics-plan-writer | 1 | 0.0s | 0.0s |
| Write | devscene:task-plan-reviewer | 2 | 0.0s | 0.0s |
| Write | devscene:task-plan-writer | 13 | 0.4s | 0.0s |
| Write | orchestrator | 3 | 0.1s | 0.0s |

`Agent` / `Task` rows are sub-agent wall time: how long the orchestrator was blocked on each dispatch, which `### Sub-agents` breaks down per dispatch. They are not time spent in a tool.

#### Slowest calls (sub-agent dispatches excluded)

| Tool | Context | Started | Duration | Result bytes | Error | Permission denied |
|---|---|---|---|---|---|---|
| Bash | orchestrator | 2026-12-08T14:04:39.928Z | 23.0s | 4 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:36:13.734Z | 14.5s | 528 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:33:25.705Z | 14.4s | 956 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T14:03:29.293Z | 14.1s | 1179 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:42:32.044Z | 13.8s | 633 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:38:35.315Z | 13.7s | 541 | true | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:41:15.986Z | 13.6s | 633 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:47:41.887Z | 13.6s | 872 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:47:03.484Z | 13.6s | 90 | false | false |
| Bash | devscene:layer-implementer | 2026-12-08T13:47:20.088Z | 13.5s | 90 | false | false |

#### Polling loops

| Context | Command | Count | Total |
|---|---|---|---|
| devscene:architecture-reviewer | git rev-parse --show-toplevel | 5 | 0.9s |
| devscene:committer | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/story_plans/renderer_feat_rendering_pipeline_and_e2e_story_plan.md devscene/ta | 11 | 2.6s |
| devscene:committer | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 15 | 30.8s |
| devscene:committer | git branch --show-current | 15 | 2.9s |
| devscene:committer | git log -1 --oneline | 14 | 2.7s |
| devscene:committer | git rev-parse --show-toplevel | 15 | 3.0s |
| devscene:committer | git status --short | 30 | 6.0s |
| devscene:committer | printenv DEVSCENE_MAIN_REPO | 15 | 2.8s |
| devscene:layer-implementer | bash devscene-scripts/typecheck.sh | 12 | 1m 24s |
| devscene:layer-implementer | git diff --name-only HEAD | 3 | 0.6s |
| devscene:layer-implementer | git ls-files --others --exclude-standard | 3 | 0.5s |
| devscene:layer-implementer | git rev-parse --show-toplevel | 13 | 2.5s |
| devscene:task-plan-reviewer | git rev-parse --show-toplevel | 3 | 0.5s |
| devscene:task-plan-writer | git rev-parse --show-toplevel | 4 | 0.7s |
| orchestrator | bash <repo_root>/devscene-scripts/commit-on-branch.sh --repo <repo_root> devscene/flow_progress/renderer_feat_rendering_pipeline_and_e2e_progress.md -- "chore:  | 14 | 3.0s |
| orchestrator | bash <repo_root>/devscene-scripts/push-branch.sh <repo_root> | 17 | 32.1s |
| orchestrator | bash devscene-scripts/flow-walker.sh next --flow task_plan_writing --branch renderer_feat_rendering_pipeline_and_e2e --outcome PASS | 4 | 1.5s |
| orchestrator | bash devscene-scripts/flow-walker.sh next --flow task_plan_writing --branch renderer_feat_rendering_pipeline_and_e2e --outcome returned | 4 | 1.4s |
| orchestrator | ls devscene/STOP devscene/PAUSE 2>/dev/null; cat devscene/.dispatch_counter 2>/dev/null \|\| echo 0 | 39 | 9.1s |

### Sub-agents

| Type | Description | Duration | Requests | Output tokens | Input tokens (uncached) | Total input tokens (incl. cache) | Cache read tokens | Cache write tokens | Wall share |
|---|---|---|---|---|---|---|---|---|---|
| devscene:prompt-injection-reviewer | Screen task prompt | 3.7s | 1 | 306 | 4 | 27902 | 10074 | 17824 | 0.0007 |
| devscene:task-plan-writer | Write task plan | 12m 47s | 42 | 89128 | 86 | 7049274 | 6802255 | 246933 | 0.1522 |
| devscene:architecture-reviewer | Architecture review of plan | 1m 10s | 11 | 8189 | 24 | 1140834 | 1013334 | 127476 | 0.014 |
| devscene:task-plan-writer | Revise task plan (arch) | 58.4s | 9 | 7578 | 20 | 377463 | 340904 | 36539 | 0.0116 |
| devscene:architecture-reviewer | Architecture re-review of plan | 44.2s | 10 | 5172 | 22 | 1009258 | 895088 | 114148 | 0.0088 |
| devscene:task-plan-reviewer | Structural plan review | 3m 30s | 24 | 23375 | 50 | 2969650 | 2800965 | 168635 | 0.0417 |
| devscene:task-plan-writer | Revise task plan (structural) | 26.9s | 4 | 3145 | 10 | 148798 | 123773 | 25015 | 0.0053 |
| devscene:architecture-reviewer | Architecture re-review of plan | 55.8s | 10 | 6360 | 22 | 889299 | 771485 | 117792 | 0.0111 |
| devscene:task-plan-reviewer | Structural plan re-review | 3m 28s | 30 | 23864 | 62 | 3454415 | 3306173 | 148180 | 0.0414 |
| devscene:task-plan-writer | Revise task plan (structural 2) | 30.9s | 6 | 3559 | 14 | 214333 | 191800 | 22519 | 0.0061 |
| devscene:architecture-reviewer | Architecture re-review of plan | 46.2s | 8 | 5584 | 18 | 786471 | 680811 | 105642 | 0.0092 |
| devscene:task-plan-reviewer | Structural plan re-review | 2m 56s | 29 | 19599 | 60 | 3133053 | 2998476 | 134517 | 0.0351 |
| devscene:layer-implementer | Implement Task 1 (shared) | 45.0s | 7 | 4836 | 16 | 259459 | 221711 | 37732 | 0.0089 |
| devscene:committer | Commit Task 1 | 30.0s | 8 | 2995 | 18 | 229152 | 201236 | 27898 | 0.006 |
| devscene:layer-implementer | Implement Task 2 (main) | 48.0s | 9 | 5116 | 20 | 363266 | 335955 | 27291 | 0.0095 |
| devscene:committer | Commit Task 2 | 20.4s | 7 | 2103 | 16 | 200107 | 185623 | 14468 | 0.004 |
| devscene:layer-implementer | Implement Task 3 (renderer) | 3m 37s | 30 | 24068 | 62 | 2853484 | 2750832 | 102590 | 0.0432 |
| devscene:committer | Commit Task 3 | 28.7s | 7 | 2995 | 16 | 238353 | 217371 | 20966 | 0.0057 |
| devscene:layer-implementer | Implement Task 4 (renderer) | 3m 13s | 20 | 23599 | 42 | 1027280 | 976769 | 50469 | 0.0384 |
| devscene:committer | Commit Task 4 | 25.4s | 7 | 2666 | 16 | 196071 | 181989 | 14066 | 0.0051 |
| devscene:layer-implementer | Implement Task 5 (renderer) | 3m 35s | 16 | 25517 | 34 | 1136599 | 1061868 | 74697 | 0.0428 |
| devscene:committer | Commit Task 5 | 26.1s | 7 | 2687 | 16 | 201974 | 186992 | 14966 | 0.0052 |
| devscene:layer-implementer | Implement Task 6 (renderer) | 2m 18s | 23 | 16125 | 48 | 1631241 | 1554886 | 76307 | 0.0276 |
| devscene:committer | Commit Task 6 | 29.9s | 7 | 3136 | 16 | 205025 | 189416 | 15593 | 0.0059 |
| devscene:layer-implementer | Implement Task 7 (renderer) | 2m 06s | 14 | 11946 | 30 | 707318 | 663631 | 43657 | 0.0252 |
| devscene:committer | Commit Task 7 | 21.6s | 7 | 2111 | 16 | 194800 | 181042 | 13742 | 0.0043 |
| devscene:layer-implementer | Implement Task 8 (renderer) | 1m 33s | 13 | 9557 | 28 | 656299 | 613428 | 42843 | 0.0185 |
| devscene:committer | Commit Task 8 | 23.3s | 7 | 2277 | 16 | 214846 | 198016 | 16814 | 0.0046 |
| devscene:layer-implementer | Implement Task 9 (tests) | 2m 06s | 20 | 11465 | 42 | 1126873 | 1073596 | 53235 | 0.025 |
| devscene:committer | Commit Task 9 | 26.5s | 7 | 2728 | 16 | 197217 | 183191 | 14010 | 0.0053 |
| devscene:layer-implementer | Implement Task 10 (tests) | 8m 12s | 34 | 47060 | 70 | 2412638 | 2327193 | 85375 | 0.0976 |
| devscene:committer | Commit Task 10 | 21.9s | 5 | 2295 | 12 | 149525 | 122246 | 27267 | 0.0044 |
| devscene:layer-implementer | Implement Task 11 (general) | 1m 27s | 14 | 7014 | 30 | 779745 | 727896 | 51819 | 0.0174 |
| devscene:committer | Commit Task 11 | 26.7s | 7 | 2837 | 16 | 207872 | 191918 | 15938 | 0.0053 |
| devscene:architecture-reviewer | Architecture review of branch | 56.3s | 12 | 6012 | 26 | 1150052 | 1032770 | 117256 | 0.0112 |
| devscene:branch-reviewer | End-of-branch code review | 4m 39s | 38 | 30075 | 78 | 4625911 | 4459330 | 166503 | 0.0554 |
| devscene:review-plan-reviewer | Meta-review code review | 22.7s | 6 | 2611 | 14 | 332368 | 266769 | 65585 | 0.0045 |
| devscene:committer | Commit code review file | 14.3s | 5 | 1333 | 12 | 143848 | 118239 | 25597 | 0.0028 |
| devscene:layer-implementer | Fix code-review Finding 1 | 36.5s | 7 | 2692 | 16 | 234429 | 202729 | 31684 | 0.0072 |
| devscene:committer | Commit Finding 1 fix | 20.7s | 6 | 2163 | 14 | 174846 | 160668 | 14164 | 0.0041 |
| devscene:skeptic-reviewer | Adversarial skeptic review | 2m 48s | 31 | 16758 | 64 | 2550009 | 2428128 | 121817 | 0.0333 |
| devscene:review-plan-reviewer | Meta-review skeptic review | 30.0s | 8 | 3251 | 18 | 388480 | 334235 | 54227 | 0.006 |
| devscene:committer | Commit skeptic review file | 17.0s | 5 | 1697 | 12 | 143549 | 130813 | 12724 | 0.0034 |
| devscene:layer-implementer | Fix skeptic Finding 1 | 36.6s | 5 | 2335 | 12 | 176345 | 158326 | 18007 | 0.0073 |
| devscene:committer | Commit skeptic Finding 1 fix | 26.2s | 7 | 2668 | 16 | 199744 | 185226 | 14502 | 0.0052 |
| devscene:statistics-plan-writer | Write branch statistics | 34.2s | 8 | 4340 | 18 | 248828 | 219428 | 29382 | 0.0068 |

### Cost and tokens

| Measure | Value |
|---|---|
| Cost | $43.66 |
| Cost — claude-opus-5-5 | $43.66 |
| Input tokens (uncached) | 1650 |
| Total input tokens (incl. cache) | 84696372 |
| Output tokens | 540704 |
| Thinking tokens (main thread) | 4544 |
| Cache read tokens | 81587799 |
| Cache write tokens | 3106923 |
| Cache write tokens, main thread (5m / 1h) | 0 / 328512 |
| Cache hit ratio | 0.9633 |
| Token source | result.modelUsage |

#### Token attribution

| Context | Input tokens (uncached) | Total input tokens (incl. cache) | Output tokens | Cache read tokens | Cache write tokens |
|---|---|---|---|---|---|
| orchestrator | 362 | 37938069 | 5234 | 37609195 | 328512 |
| sub-agents | 1288 | 46758303 | 486927 | 43978604 | 2778411 |
| remainder | 0 | 0 | 48543 | 0 | 0 |

Remainder: tokens the session total holds that neither the orchestrator's requests nor the dispatches' transcripts account for.

### Reliability

| Measure | Value |
|---|---|
| API retries | 0 |
| Permission denials | 31 |
| Sub-agents spawned / failed / killed | 46 / 0 / 0 |
| terminal_reason | completed |
| stop_reason | end_turn |
| Turns | 253 |
| Time to first token | 0.8s |
| Rate-limit peak | seven_day 0.09 |
