### 2. The fixture adapter's header comment says `getRunDetail` does not read the scenario's snapshot, but it does

**File:** `src/renderer/studio/fixture.ts` (header comment above `FIXTURE_MARKER`) — "// delivered so far, not from the scenario's snapshot."

The header comment now ends with:

```ts
// getRunDetail answers on a later tick, like IPC, from the runs and Issues this adapter has
// delivered so far, not from the scenario's snapshot.
```

The code does not do that. `createFixtureStudio` seeds both tracking maps from the scenario's snapshot before anything is delivered:

```ts
  const runs = new Map<string, Run>(
    scenario.runs.snapshot.map((r) => [runId(r), r]),
  );
  const issues = new Map<number, Issue>(
    scenario.issues.snapshot.map((i) => [issueId(i), i]),
  );
```

After that, `tracking(…)` applies each delivered event to the maps. So `getRunDetail` answers from the snapshot plus every event delivered since. It answers `ok` for every snapshot run even when nothing has subscribed. `src/renderer/studio/__tests__/fixture.test.ts` ("answers ok for every snapshot run in scenario %s") depends on exactly that: it calls `getRunDetail` without ever calling `onRunsUpdated`.

As written, the comment would lead a reader to expect `not_found` before the first subscription delivers. A reader who "fixes" the code to match the comment would break that test and the detail screen's deep link.

**Fix:** replace those two comment lines with:

```ts
// getRunDetail answers on a later tick, like IPC, from the scenario's snapshot as updated by
// every runs and Issues event this adapter has delivered since, so a delivered upsert wins.
```

This changes a comment only and runs no test. The full suite runs later, in the Run gates phase.

- **Deviations from plan:** Evidence downgrade — whole-tree typecheck failed outside this change. Ran `bash devscene-scripts/typecheck.sh` from the checkout root; verdict line `FAIL: typecheck (exit 1)`. `tsc -b` and `prettier --check .` passed; the one failing check is ESLint `@typescript-eslint/switch-exhaustiveness-check` in `src/renderer/features/board/ConnectionStatus.tsx` ("Switch is not exhaustive. Cases not matched: \"connecting\" | undefined"). That file is not in this unit's diff (`git diff --name-only HEAD` lists only `src/renderer/studio/fixture.ts`), and the unit changed only comment lines, so it defined or changed no symbol. The Run gates phase's whole-tree typecheck run verifies it.
