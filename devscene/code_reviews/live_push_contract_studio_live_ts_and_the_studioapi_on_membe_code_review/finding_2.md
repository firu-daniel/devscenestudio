### 2. The `studio-live.ts` header cites "07 §2 row 16" for "not an event bus", which that row does not say

**File:** `src/shared/contract/studio-live.ts` (header comment) — "// One message type per topic channel, not an event bus (07 §2 row 16)."

I checked the cited row in `research/architecture-research/07-recommendation.md`, `## 2. Resolved disagreements`. Row 16 is "Push vocabulary and first board load". It settles the `snapshot`/`upsert`/`remove`/`status` vocabulary and the absence of a `getBoard` verb. It says nothing about topic channels and nothing about an event bus. The claims the comment makes are stated elsewhere:

- "not an event bus": 07 §1 row 6, in `## 1. Answers to the owner's questions` (the "Can expause_web be the model?" row: "Leave behind: … the global event bus"). 07 §1 row 3 says the same ("Skip … a global event bus"). This is §1, not §2: row 6 of `## 2. Resolved disagreements` is "Log backfill (`reset`) message size", the row the same header already cites, correctly, for "there is no `reset` message".
- One channel per topic: 03's TL;DR (`research/architecture-research/03-reactive-data-flow.md`, "`onRunsUpdated`/`runs:updated`, `onIssuesUpdated`/`issues:updated`, `onLogLines`/`log:lines`").

The comment is the citation a later reader follows to check the rule. As written, it sends them to a row that does not support it.

**Fix:** in `src/shared/contract/studio-live.ts`, replace the line

```ts
// One message type per topic channel, not an event bus (07 §2 row 16).
```

with

```ts
// One message type per topic channel (03 TL;DR: `runs:updated`, `issues:updated`, `log:lines`),
// not an event bus (07 §1 row 6).
```

Leave the other header lines unchanged, including the `(07 §2 row 6)` citation on the `reset` line, which is correct. This is a comment-only change, so no test file is added or edited. The gate run belongs to the Run gates phase.
