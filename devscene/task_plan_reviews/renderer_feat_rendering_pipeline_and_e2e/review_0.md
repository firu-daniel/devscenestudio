# Task plan review — iteration 0

## Must Fix

1. **The corpus spec waits for a visible `log-tail-row` that several rows never make visible** — `task_10_plan.md`.
   In the per-row test, the second `**Work:**` bullet says "wait for `run-detail-issue-body` and `log-tail-row`". Task 4's interface (restated in `task_8_plan.md`) has `parseAnsi` drop OSC, DCS, SOS/PM/APC and unterminated sequences entirely. It returns `[]` when nothing else is left on the line. Task 5's ANSI families include exactly such rows: OSC 52 (clipboard), OSC 0 (window title), a DCS (sixel-style) payload, APC / PM strings and an unterminated OSC. In `xss-corpus.ts` (Task 6), each of those runs has a single log line, seq 1, whose payload is the whole row. Task 8's `LogRow` then renders `<span data-testid="log-tail-row">` with no children. That is an inline element with a zero-width bounding box. Playwright's default wait (`locator.waitFor()` / `toBeVisible()`) needs a non-empty bounding box, so those tests time out and the gate fails in CI. The rows are not unsafe; the wait is wrong. Playwright is outside the harness gate, so no unit in the run can catch this. It would first show up as a red `e2e` job on the PR.
   **Fix:** In `task_10_plan.md`, make the per-row wait not depend on the row having visible text. Wait for `log-tail-row` with `state: "attached"`, or wait for `log-tail` plus a `log-tail-row` count of 1. Say in the bullet that rows whose payload is only dropped control sequences render an empty row, so a visibility wait is wrong for them. Optionally, add a case to `task_8_plan.md`'s `LogTail.test.tsx` work: a line made only of an OSC sequence still renders exactly one empty `log-tail-row` and no `skipped` marker. That pins the DOM shape the spec relies on.

## Should Fix

1. **Task 10's `**Depends on:**` omits the two tasks whose DOM it asserts** — `task_10_plan.md`.
   The spec asserts `run-detail-issue-body` containing `safe-markdown` (Task 7) and `span.ansi-*` inside `log-tail-row` (Task 8). Neither task is in its `**Depends on:**` list. The selectors are restated in the Work bullets, so the file still works on its own. Still, the producer of each contract should be named, as Task 9 does for the same ids.
   **Fix:** Add Task 7 (`run-detail-issue-body` > `safe-markdown`, rendered from `RunDetail.issue.body`) and Task 8 (spans as `<span className={cls}>` text children of `log-tail-row`, unstyled spans as bare text) to `**Depends on:**`.

2. **The `createPolicy` assertion in `policy.test.ts` trips the `CREATE_POLICY` lint ban** — `task_3_plan.md`.
   `eslint.config.js` applies `no-restricted-properties` with `CREATE_POLICY` to every `src/renderer/**/*.{ts,tsx}` file, `__tests__/` included. Only `policy.ts` is exempt. The plan asks the test to assert that "`createPolicy` was called … exactly twice". Written the obvious way (`expect(stub.createPolicy).toHaveBeenCalledTimes(2)`), that is a banned member access and fails the lint gate (`--max-warnings 0`).
   **Fix:** In the `__tests__/policy.test.ts` bullet, say the spy is held in a local (`const createPolicy = vi.fn(…)`), stubbed as `{ createPolicy }`, and asserted through the local. That way no `.createPolicy` member access appears in the test file.
