### 1. The `StudioApi` comment says every `on*` member delivers a `snapshot` on subscribe, but `onLogLines` delivers line batches

**File:** `src/shared/contract/studio-api.ts` (`StudioApi`) — "// Each delivers `snapshot` on subscribe, then one-entity events (07 §3.5), and returns the"

The two-line comment sits above `onRunsUpdated`, and the next comment starts only at `setVisible`. A reader therefore takes it as covering all three `on*` members. For `onRunsUpdated` and `onIssuesUpdated` it is correct. For `onLogLines` it is wrong. That member's callback receives `readonly LogLine[]`, which is not a `LiveEvent`, so there is no `snapshot` and no one-entity event. Its first message after subscribe is the ring contents, sent as ordinary `log:lines` batches with no `reset` message: 07 §2 row 6, and 03 §5.3 ("The first message after subscribe is the current ring contents"). In the 07 §3.5 diagram the log path is the separate `log:lines` line, not the `snapshot on subscribe, then upsert/remove/status` path.

Who gets this wrong: the implementer of the later log-tail work (`useLogTail`) and the Day 2 preload. Reading this comment, they would expect a `snapshot` form on the log channel. This branch's own `studio-live.ts` comment says the opposite ("there is no `reset` message (07 §2 row 6)").

**Fix:** in `src/shared/contract/studio-api.ts`, replace the two comment lines above `readonly onRunsUpdated` with this:

```ts
  // onRunsUpdated / onIssuesUpdated deliver `snapshot` on subscribe, then one-entity events
  // (07 §3.5); onLogLines delivers `log:lines` batches, the ring's backfill first (07 §2 row 6).
  // Each returns the closure that ends the subscription (07 §3.4, "Observer as `subscribe → unsubscribe`").
```

Leave the members and every other line unchanged. This is a comment-only change, so no test file is added or edited. The gate run belongs to the Run gates phase.
